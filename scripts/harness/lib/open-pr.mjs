// @ts-check
// `node scripts/harness/bin/open-pr.mjs` : finalise un ticket. Vérifie la branche et le périmètre, pousse
// (le hook pre-push lance lint, typecheck et tests), ouvre la PR liée au ticket (Closes #n) et passe le ticket In review.

import { parseArgs } from "node:util";
import { findClosingIssueRefs, parseBranchName, validatePrTitle } from "./conventions.mjs";
import { moveIssueTo } from "./status-update.mjs";
import { isOwned, ownedPaths } from "./ticket.mjs";

export const USAGE = `Usage : node scripts/harness/bin/open-pr.mjs [--title "<titre>"] [--body-file <fichier>] [--reviewer <login>]… [--draft]
  À lancer depuis la branche du ticket, tout étant commité.
  --title      titre de la PR, qui deviendra le commit squashé sur main (par défaut : le titre du ticket)
  --body-file  description rédigée d'après .github/pull_request_template.md (« Closes #n » ajouté si absent)
  --reviewer   relecteur à solliciter, autre que toi (répétable)
  --draft      PR brouillon : le ticket reste In progress`;

const AFTER_OPENING =
  "Ensuite : fais relire la PR par quelqu'un d'autre (skill /pr-review côté relecteur) et suis la CI (`gh pr checks`). La fusion (squash) est faite par un humain, après approbation et CI verte.";

/**
 * @typedef {{
 *   argv: string[],
 *   github: any,
 *   git: { currentBranch: () => string, isClean: () => boolean, fetch: (b: string) => void, behindCount: (r: string) => number, aheadCount: (r: string) => number, filesChangedSince: (r: string) => string[], pushCurrentBranch: () => number },
 *   io: { readFile: (path: string) => string, readTemplate: () => string, writeTempFile: (content: string) => string },
 *   log: { info: (m: string) => void, warn: (m: string) => void, error: (m: string) => void },
 *   config: { baseBranch: string },
 * }} Deps
 * @typedef {ReturnType<typeof parseOptions>} Options
 * @typedef {{ branch: string, issueNumber: number, base: string }} Ticket
 * @typedef {{ repo: any, issue: any, title: string, body: string }} Draft
 */

/**
 * @param {Deps} deps
 * @returns {number} code de sortie
 */
export function openPr(deps) {
  const options = parseOptions(deps.argv);
  if (options.help) {
    deps.log.info(USAGE);
    return 0;
  }
  if (options.error) {
    deps.log.error(`${options.error}\n${USAGE}`);
    return 2;
  }
  const ready = checkBranchReady(deps);
  if ("error" in ready) return fail(deps.log, ready.error);

  const draft = draftPullRequest(ready.ticket, options, deps);
  if ("error" in draft) return fail(deps.log, draft.error);

  deps.log.info("▶ Push de la branche (le hook pre-push lance lint, typecheck et tests : compte 1 à 3 minutes)…");
  if (deps.git.pushCurrentBranch() !== 0) {
    return fail(deps.log, "Push refusé : corrige ce que les vérifications signalent (ou le conflit distant), puis relance open-pr.");
  }
  publish(ready.ticket, draft, options, deps);
  return 0;
}

/**
 * La branche est-elle une branche de ticket, propre, à jour et en avance sur la base ?
 * @param {Deps} deps
 * @returns {{ ticket: Ticket } | { error: string }}
 */
function checkBranchReady({ git, config }) {
  const branch = git.currentBranch();
  const parsed = parseBranchName(branch);
  if (!parsed) {
    return { error: `Branche « ${branch} » hors convention <numéro>-<slug> : open-pr s'utilise depuis une branche créée par take-ticket (skill /ticket).` };
  }
  if (!git.isClean()) return { error: "Il reste des modifications non commitées : commite-les avant d'ouvrir la PR." };

  const base = `origin/${config.baseBranch}`;
  git.fetch(config.baseBranch);
  const behind = git.behindCount(base);
  if (behind > 0) {
    return { error: `Ta branche a ${behind} commit(s) de retard sur ${base} : lance \`git rebase ${base}\`, relance les tests, puis open-pr.` };
  }
  if (git.aheadCount(base) === 0) return { error: `Aucun commit à proposer par rapport à ${base}.` };
  return { ticket: { branch, issueNumber: parsed.issueNumber, base } };
}

/**
 * Prépare le titre (validé) et la description (liée au ticket, avec les fichiers hors périmètre) de la PR.
 * @param {Ticket} ticket
 * @param {Options} options
 * @param {Deps} deps
 * @returns {Draft | { error: string }}
 */
function draftPullRequest(ticket, options, { github, git, io, log }) {
  const repo = github.repository();
  const issue = github.getIssue(repo, ticket.issueNumber);
  const title = options.title ?? issue.title;
  const titleCheck = validatePrTitle(title);
  if (!titleCheck.valid) return { error: `Titre de PR refusé : ${titleCheck.errors.join(" ")} Précise-le avec --title.` };

  const body = withClosingRef(options.bodyFile ? io.readFile(options.bodyFile) : io.readTemplate(), ticket.issueNumber);
  const outside = filesOutsideTicket(git.filesChangedSince(ticket.base), issue.body);
  if (outside.length === 0) return { repo, issue, title, body };
  log.warn(`⚠ Fichiers modifiés hors du périmètre du ticket (section « Possède ») : ${outside.join(", ")}. Justifie-les dans la PR ou retire-les.`);
  return { repo, issue, title, body: `${body.trimEnd()}\n\n${outsideSection(outside)}` };
}

/**
 * @param {string[]} changed
 * @param {string} issueBody
 */
function filesOutsideTicket(changed, issueBody) {
  const owned = ownedPaths(issueBody);
  return owned.length === 0 ? [] : changed.filter((file) => !isOwned(file, owned));
}

/** @param {string[]} files */
const outsideSection = (files) =>
  ["## Fichiers hors périmètre du ticket", "Absents de la section « Possède » du ticket : pourquoi sont-ils modifiés ?", ...files.map((f) => `- \`${f}\``)].join("\n");

/**
 * Ouvre la PR (sauf si elle existe déjà) et passe le ticket In review.
 * @param {Ticket} ticket
 * @param {Draft} draft
 * @param {Options} options
 * @param {Deps} deps
 */
function publish(ticket, { repo, issue, title, body }, options, { github, io, log, config }) {
  const existing = github.findPullRequest(ticket.branch);
  if (existing?.state === "OPEN") {
    log.info(`✔ PR déjà ouverte, mise à jour poussée : ${existing.url}`);
    if (existing.isDraft === false) markInReview({ github, repo, issue }, log);
    return;
  }
  const url = github.createPullRequest({
    base: config.baseBranch,
    head: ticket.branch,
    title,
    bodyFile: io.writeTempFile(body),
    draft: options.draft,
    reviewers: options.reviewers,
  });
  log.info(`✔ PR ouverte : ${url}`);
  if (options.draft) {
    log.info("PR brouillon : le ticket reste In progress. Passe-la en relecture avec `gh pr ready`, puis relance open-pr.");
  } else {
    markInReview({ github, repo, issue }, log);
  }
  log.info(AFTER_OPENING);
}

/**
 * @param {{ github: any, repo: any, issue: any }} target
 * @param {Deps["log"]} log
 */
function markInReview(target, log) {
  const moved = moveIssueTo("inReview", target);
  if (moved.ok) log.info(`✔ Statut ${moved.detail}`);
  else log.warn(`⚠ Statut natif non mis à jour (${moved.detail}).`);
}

/** @param {string[]} argv */
function parseOptions(argv) {
  try {
    const { values } = parseArgs({
      args: argv[0] === "--" ? argv.slice(1) : argv,
      strict: true,
      options: {
        title: { type: "string" },
        "body-file": { type: "string" },
        reviewer: { type: "string", multiple: true },
        draft: { type: "boolean" },
        help: { type: "boolean", short: "h" },
      },
    });
    return {
      title: values.title,
      bodyFile: values["body-file"],
      reviewers: values.reviewer ?? [],
      draft: values.draft === true,
      help: values.help === true,
      error: null,
    };
  } catch (error) {
    return { title: undefined, bodyFile: undefined, reviewers: [], draft: false, help: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * @param {string} body
 * @param {number} issueNumber
 */
function withClosingRef(body, issueNumber) {
  const filled = body.replace(/^Closes #[ \t]*$/m, `Closes #${issueNumber}`);
  return findClosingIssueRefs(filled).includes(issueNumber) ? filled : `Closes #${issueNumber}\n\n${filled}`;
}

/**
 * @param {{ error: (m: string) => void }} log
 * @param {string} message
 */
function fail(log, message) {
  log.error(`✖ ${message}`);
  return 1;
}

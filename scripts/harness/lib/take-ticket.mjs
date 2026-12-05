// @ts-check
// `node scripts/harness/bin/take-ticket.mjs <numéro>` : protocole de prise de ticket de l'équipe (ticket #6).
// 1. vérifie que le ticket est libre : assignés, « en cours », statut, branche, PR, dépendances, fichiers en conflit ;
// 2. s'assigne et pose « en cours », puis relit pour détecter une prise simultanée ;
// 3. passe le statut natif à In progress ;
// 4. crée la branche <numéro>-<slug> liée au ticket depuis origin/main et bascule dessus ;
// 5. affiche la fiche du ticket : fichiers possédés, critères d'acceptation, tests demandés.

import { parseArgs } from "node:util";
import { evaluateClaim } from "./claim.mjs";
import { buildBranchName, parseBranchName } from "./conventions.mjs";
import { moveIssueTo } from "./status-update.mjs";
import { TAKEN_LABEL, ticketBrief } from "./ticket.mjs";

export const USAGE = `Usage : node scripts/harness/bin/take-ticket.mjs <numéro> [--dry-run]
  Prend le ticket GitHub <numéro> (ou #<numéro>, ou son URL) selon le protocole de l'équipe.
  --dry-run  vérifie et affiche ce qui serait fait, sans rien modifier`;

const NEXT_STEPS = `Prochaines étapes :
  1. Relis le ticket et ses commentaires : gh issue view <numéro> --comments (et ses planches dans docs/maquette/).
  2. TDD (skill /tdd) : un critère d'acceptation → un test rouge → le code minimal → refactoring.
  3. Ne modifie que les fichiers possédés, vérifie la définition de fini (AGENTS.md), puis ouvre la PR (skill /pr-open).`;

/**
 * @typedef {{ info: (m: string) => void, warn: (m: string) => void, error: (m: string) => void }} Logger
 * @typedef {{
 *   argv: string[],
 *   github: any,
 *   git: { isClean: () => boolean, fetch: (branch: string) => void, localBranchExists: (branch: string) => boolean, switchTo: (branch: string) => void, switchTracking: (branch: string) => void },
 *   log: Logger,
 *   config: { baseBranch: string, wipLimit: number },
 * }} Deps
 * @typedef {ReturnType<typeof assess>} Assessment
 */

/**
 * @param {Deps} deps
 * @returns {number} code de sortie
 */
export function takeTicket(deps) {
  const { log, git, config } = deps;
  const options = parseOptions(deps.argv);
  const usageExit = usageExitCode(options, log);
  if (usageExit !== null) return usageExit;
  if (!workingTreeAllows(options.dryRun, git, log)) return 1;
  const assessment = assess(/** @type {number} */ (options.number), deps);
  if (assessment.decision.verdict === "blocked") return 1;

  const branch = chooseBranch(assessment.issue, assessment.decision.verdict);
  warnAboutWorkInProgress(deps.github.myOpenIssues(), assessment.issue.number, config.wipLimit, log);
  if (options.dryRun) {
    const claim = assessment.decision.verdict === "claim" ? `assignation à @${assessment.me} et étiquette « ${TAKEN_LABEL} », ` : "";
    log.info(`Simulation : ${claim}statut In progress, branche ${branch} depuis origin/${config.baseBranch}. Rien n'a été modifié.`);
    log.info(formatBrief(assessment.issue));
    return 0;
  }
  if (!takeOwnership(assessment, deps)) return 1;
  startWork(assessment, branch, deps);
  return 0;
}

/**
 * @param {ReturnType<typeof parseOptions>} options
 * @param {Logger} log
 * @returns {number | null} code de sortie si l'exécution s'arrête là
 */
function usageExitCode(options, log) {
  if (options.help) {
    log.info(USAGE);
    return 0;
  }
  if (options.error) {
    log.error(`${options.error}\n${USAGE}`);
    return 2;
  }
  if (!options.number) {
    log.error(USAGE);
    return 2;
  }
  return null;
}

/**
 * On ne change pas de branche avec des modifications en cours ; une simulation se contente de prévenir.
 * @param {boolean} dryRun
 * @param {Deps["git"]} git
 * @param {Logger} log
 */
function workingTreeAllows(dryRun, git, log) {
  if (git.isClean()) return true;
  const message = "Ta copie de travail contient des modifications non commitées : commite-les ou mets-les de côté (git stash) avant de prendre un ticket.";
  if (dryRun) log.warn(`⚠ ${message}`);
  else log.error(`✖ ${message}`);
  return dryRun;
}

/**
 * Lit le ticket et les tickets en cours, décide s'il peut être pris et affiche le diagnostic.
 * @param {number} number
 * @param {Deps} deps
 */
function assess(number, { github, log }) {
  const repo = github.repository();
  const me = /** @type {string} */ (github.viewerLogin());
  const issue = github.getIssue(repo, number);
  const decision = evaluateClaim(issue, me, github.ticketsInProgress());

  log.info(`🎫 #${issue.number} — ${issue.title}\n   ${issue.url}`);
  for (const warning of decision.warnings) log.warn(`⚠ ${warning}`);
  if (decision.verdict === "blocked") {
    for (const blocker of decision.blockers) log.error(`✖ ${blocker}`);
    log.error("Ticket non pris, rien n'a été modifié. Choisis-en un autre, ou propose de relire une PR en attente (skill /pr-review).");
  }
  return { repo, me, issue, decision };
}

/**
 * S'assigne le ticket avec l'étiquette « en cours », puis relit pour détecter une prise simultanée.
 * @param {Assessment} assessment
 * @param {Deps} deps
 * @returns {boolean} vrai si le ticket est bien à nous
 */
function takeOwnership({ repo, me, issue, decision }, { github, log }) {
  if (decision.verdict === "resume") {
    log.info(`✔ Ticket déjà assigné à @${me} : reprise`);
    return true;
  }
  github.claim(issue.number);
  /** @type {string[]} */
  const assignees = github.getIssue(repo, issue.number).assignees;
  const competitors = assignees.filter((login) => login.toLowerCase() !== me.toLowerCase());
  if (competitors.length > 0) {
    // Départage déterministe : le premier login alphabétique garde le ticket, les autres se retirent (jamais tous).
    const winner = [...assignees].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))[0];
    const others = competitors.map((login) => `@${login}`).join(", ");
    if (winner.toLowerCase() !== me.toLowerCase()) {
      github.unassignSelf(issue.number);
      log.error(`✖ ${others} a pris ce ticket au même moment et le garde : je t'ai retiré. Choisis un autre ticket.`);
      return false;
    }
    log.warn(`⚠ ${others} a pris ce ticket au même moment : tu le gardes, ${others} doit se retirer (take-ticket le fait de son côté).`);
  }
  log.info(`✔ Ticket assigné à @${me}, étiquette « ${TAKEN_LABEL} »`);
  return true;
}

/**
 * Passe le ticket In progress, crée sa branche liée, bascule dessus et affiche la fiche du ticket.
 * @param {Assessment} assessment
 * @param {string} branch
 * @param {Deps} deps
 */
function startWork({ repo, issue }, branch, { github, git, log, config }) {
  const moved = moveIssueTo("inProgress", { github, repo, issue });
  if (moved.ok) log.info(`✔ Statut ${moved.detail}`);
  else log.warn(`⚠ Statut natif non mis à jour (${moved.detail}) : l'étiquette « ${TAKEN_LABEL} » prévient l'équipe.`);
  if (!issue.linkedBranches.includes(branch)) {
    github.createLinkedBranch(issue.number, { branch, base: config.baseBranch });
    log.info(`✔ Branche ${branch} créée depuis origin/${config.baseBranch} et liée au ticket`);
  }
  git.fetch(branch);
  if (git.localBranchExists(branch)) git.switchTo(branch);
  else git.switchTracking(branch);
  log.info(`✔ Tu travailles maintenant sur ${branch}\n\n${formatBrief(issue)}\n\n${NEXT_STEPS.replace("<numéro>", String(issue.number))}`);
}

/**
 * Fiche du ticket : le périmètre à respecter et la liste de tests de départ (TDD).
 * @param {{ number: number, body: string }} issue
 */
function formatBrief(issue) {
  const { owned, criteria, tests } = ticketBrief(issue.body);
  const lines = [`Fiche du ticket #${issue.number}`];
  lines.push(
    owned.length > 0
      ? `  Fichiers possédés (ne modifie rien d'autre) : ${owned.map((path) => `\`${path}\``).join(", ")}`
      : "  Fichiers possédés : non précisés dans le ticket, annonce ton périmètre à l'équipe.",
  );
  if (criteria.length > 0) lines.push("  Critères d'acceptation → tes premiers tests :", ...criteria.map((c, i) => `    ${i + 1}. ${c}`));
  if (tests.length > 0) lines.push("  Tests demandés :", ...tests.map((t) => `    - ${t}`));
  return lines.join("\n");
}

/** @param {string[]} argv */
function parseOptions(argv) {
  try {
    const { values, positionals } = parseArgs({
      args: argv[0] === "--" ? argv.slice(1) : argv,
      allowPositionals: true,
      strict: true,
      options: { "dry-run": { type: "boolean" }, help: { type: "boolean", short: "h" } },
    });
    if (positionals.length > 1) throw new Error("Un seul ticket à la fois.");
    const match = /(\d+)\/?$/.exec(positionals[0] ?? "");
    return { number: match ? Number(match[1]) : null, dryRun: values["dry-run"] === true, help: values.help === true, error: null };
  } catch (error) {
    return { number: null, dryRun: false, help: false, error: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Sur une reprise, garde la branche déjà liée au ticket ; sinon « <numéro>-<slug> ».
 * @param {{ number: number, title: string, linkedBranches: string[] }} issue
 * @param {"claim" | "resume"} verdict
 */
function chooseBranch(issue, verdict) {
  const existing = issue.linkedBranches.find((name) => parseBranchName(name)?.issueNumber === issue.number);
  if (verdict === "resume" && existing) return existing;
  return buildBranchName({ issueNumber: issue.number, title: issue.title });
}

/**
 * @param {{ number: number, title: string }[]} openIssues
 * @param {number} current
 * @param {number} limit
 * @param {Logger} log
 */
function warnAboutWorkInProgress(openIssues, current, limit, log) {
  const others = openIssues.filter((issue) => issue.number !== current);
  if (others.length < limit) return;
  const list = others.map((issue) => `#${issue.number} ${issue.title}`).join(", ");
  log.warn(`⚠ Limite de travail en cours (${limit}) : tu as déjà ${others.length} ticket(s) ouvert(s) assigné(s) (${list}). Termine ou libère avant d'empiler.`);
}

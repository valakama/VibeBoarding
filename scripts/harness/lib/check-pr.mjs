// @ts-check
// Vérification CI d'une Pull Request : titre, lien vers le ticket, nom de branche.
// Lit l'événement GitHub (GITHUB_EVENT_PATH) au lieu d'interpoler le titre dans un script shell (injection).

import { BRANCH_EXAMPLE, findClosingIssueRefs, parseBranchName, validatePrTitle } from "./conventions.mjs";

/**
 * @param {{ title: string, body: string | null | undefined, headRef: string, authorType: string, draft?: boolean }} pr
 * @returns {{ errors: string[], warnings: string[] }}
 */
export function checkPullRequest({ title, body, headRef, authorType, draft = false }) {
  if (authorType === "Bot") return { errors: [], warnings: [] };
  const errors = [];
  const warnings = [];

  const titleCheck = validatePrTitle(title);
  if (!draft && !titleCheck.valid) errors.push(`Titre : ${titleCheck.errors.join(" ")} (il devient le commit squashé sur main).`);

  const closed = findClosingIssueRefs(body);
  if (closed.length === 0) {
    errors.push("Description : la PR doit fermer son ticket avec « Closes #<numéro> » (voir .github/pull_request_template.md).");
  }

  const branch = parseBranchName(headRef);
  if (!branch) {
    errors.push(`Branche « ${headRef} » hors convention <numéro>-<slug> (ex. ${BRANCH_EXAMPLE}) : prends le ticket avec /ticket (take-ticket).`);
  } else if (closed.length > 0 && !closed.includes(branch.issueNumber)) {
    warnings.push(`La branche vise le ticket #${branch.issueNumber} mais la description ferme ${closed.map((n) => `#${n}`).join(", ")}.`);
  }
  return { errors, warnings };
}

/**
 * Point d'entrée CI : lit l'événement pull_request et produit des annotations GitHub.
 * @param {{ event: any, log: (line: string) => void }} deps
 * @returns {number} code de sortie
 */
export function runPullRequestCheck({ event, log }) {
  const pr = event?.pull_request;
  if (!pr) {
    log("::warning::Événement sans pull_request : rien à vérifier.");
    return 0;
  }
  const { errors, warnings } = checkPullRequest(fromEvent(pr));
  for (const warning of warnings) log(`::warning title=Hygiène de PR::${warning}`);
  for (const error of errors) log(`::error title=Hygiène de PR::${error}`);
  if (errors.length === 0) log("✔ PR conforme : titre, ticket fermé par « Closes #n », branche <numéro>-<slug>.");
  return errors.length > 0 ? 1 : 0;
}

/** @param {any} pr charge utile « pull_request » de l'événement GitHub */
function fromEvent(pr) {
  return { title: pr.title, body: pr.body, headRef: pr.head?.ref ?? "", authorType: pr.user?.type ?? "User", draft: pr.draft === true };
}

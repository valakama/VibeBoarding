// @ts-check
// Source unique des conventions Git de l'équipe (ticket #6) : branches, titres de PR, liens vers les tickets.
// Utilisée par les hooks Git, les hooks Claude Code et la CI : ne jamais dupliquer ces règles ailleurs.

export const PROTECTED_BRANCHES = Object.freeze(["main", "master"]);
export const MAX_TITLE_LENGTH = 100;
/** Exemple de nom de branche à citer dans les messages. */
export const BRANCH_EXAMPLE = "17-accueil-onboarde";

const BRANCH_PATTERN = /^([1-9]\d*)-([a-z0-9]+(?:-[a-z0-9]+)*)$/;
// « Brouillon de parcours » est du vocabulaire métier : seuls « [Brouillon] », « Brouillon : »… marquent un titre provisoire.
const WIP_TITLE = /^\s*(\[\s*(wip|draft|brouillon)\s*\]|(wip|draft|brouillon)\s*:|wip\b)/i;
const CLOSING_REF = /\b(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?):?\s+(?:[\w.-]+\/[\w.-]+)?#(\d+)\b/gi;

/**
 * Transforme un titre en segment d'URL : minuscules, sans accents, mots séparés par des tirets.
 * @param {string} text
 * @param {number} [maxLength]
 */
export function slugify(text, maxLength = 40) {
  const slug = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return truncateOnWordBoundary(slug, maxLength) || "ticket";
}

/**
 * @param {string} slug
 * @param {number} maxLength
 */
function truncateOnWordBoundary(slug, maxLength) {
  if (slug.length <= maxLength) return slug;
  const cut = slug.slice(0, maxLength);
  const lastDash = cut.lastIndexOf("-");
  return lastDash > 0 ? cut.slice(0, lastDash) : cut;
}

/**
 * Branche d'un ticket : « <numéro>-<slug> », ex. « 17-accueil-onboarde ».
 * @param {{ issueNumber: number, title: string }} params
 */
export function buildBranchName({ issueNumber, title }) {
  if (!Number.isInteger(issueNumber) || issueNumber < 1) {
    throw new Error(`Numéro de ticket invalide : ${issueNumber}.`);
  }
  return `${issueNumber}-${slugify(title)}`;
}

/**
 * @param {string} name
 * @returns {{ issueNumber: number, slug: string } | null}
 */
export function parseBranchName(name) {
  const match = BRANCH_PATTERN.exec(name);
  return match ? { issueNumber: Number(match[1]), slug: match[2] } : null;
}

/** @param {string} name */
export function isProtectedBranch(name) {
  return PROTECTED_BRANCHES.includes(name);
}

/**
 * Le titre de la PR devient le message du commit squashé sur main : clair, court, définitif.
 * @param {string} title
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validatePrTitle(title) {
  const errors = [];
  if (title.trim() === "") errors.push("Le titre est vide.");
  if (title.length > MAX_TITLE_LENGTH) {
    errors.push(`Titre trop long : ${title.length} caractères (maximum ${MAX_TITLE_LENGTH}).`);
  }
  if (WIP_TITLE.test(title)) {
    errors.push("Pas de « WIP » dans le titre : ouvre plutôt la PR en brouillon (--draft).");
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Numéros des tickets fermés par les mots-clés GitHub (Closes #12, fixes #3, resolves: #4…).
 * @param {string | undefined | null} body
 * @returns {number[]}
 */
export function findClosingIssueRefs(body) {
  if (!body) return [];
  const numbers = [...body.matchAll(CLOSING_REF)].map((match) => Number(match[1]));
  return [...new Set(numbers)];
}

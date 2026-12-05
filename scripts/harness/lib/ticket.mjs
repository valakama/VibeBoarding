// @ts-check
// Lit un ticket rédigé au format de l'équipe (sections « ## Fichiers », « ## Critères d'acceptation », « ## Tests »)
// et compare les fichiers qu'il possède : deux tickets en cours ne modifient jamais les mêmes fichiers.

/** Étiquette posée sur un ticket pris (voir l'assigné). */
export const TAKEN_LABEL = "en cours";
/** Étiquette des tâches sans code, faites par une personne. */
export const HUMAN_LABEL = "humain";

const GLOB_CHARS = /[*?{]/;

/**
 * Contenu d'une section « ## <titre> », jusqu'au titre de niveau 2 suivant ou à une ligne « --- ».
 * @param {string | null | undefined} body
 * @param {string} title
 * @returns {string | null}
 */
export function sectionOf(body, title) {
  const lines = (body ?? "").replaceAll("\r\n", "\n").replaceAll("’", "'").split("\n");
  const start = lines.findIndex((line) => line.trim().toLowerCase() === `## ${title.toLowerCase()}`);
  if (start === -1) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^##\s/.test(line) || /^---\s*$/.test(line));
  return rest.slice(0, end === -1 ? rest.length : end).join("\n").trim();
}

/**
 * Fichiers et dossiers que le ticket possède : la phrase « **Possède** : `a`, `b/**`… » de la section Fichiers.
 * La phrase s'arrête au premier point hors des chemins (« Lit `x` sans le modifier. » n'en fait pas partie).
 * @param {string | null | undefined} body
 * @returns {string[]}
 */
export function ownedPaths(body) {
  const section = sectionOf(body, "Fichiers") ?? "";
  const start = section.search(/\*\*Possède\*\*/i);
  if (start === -1) return [];
  const text = section.slice(start);
  const masked = text.replace(/`[^`]*`/g, (code) => `\`${"x".repeat(code.length - 2)}\``);
  const end = masked.search(/\.(\s|$)/);
  const sentence = end === -1 ? text : text.slice(0, end);
  return [...sentence.matchAll(/`([^`]+)`/g)].map((match) => match[1].trim()).filter(looksLikePath);
}

/** « src/a.ts », « src/** », « .env.example », « Dockerfile » ; pas « requireRole ». @param {string} token */
const looksLikePath = (token) => /[./*]/.test(token) || /^[A-Z]\w*file$/.test(token);

/**
 * Tickets qui doivent être fermés avant celui-ci : les « #n » des lignes « Bloqué par » de la section Dépendances.
 * @param {string | null | undefined} body
 * @returns {number[]}
 */
export function dependenciesOf(body) {
  return (sectionOf(body, "Dépendances") ?? "")
    .split("\n")
    .filter((line) => /bloqué par/i.test(line))
    .flatMap((line) => [...line.matchAll(/#(\d+)/g)].map((match) => Number(match[1])));
}

/**
 * Lignes utiles d'une section : cases à cocher et puces, sans leur marqueur.
 * @param {string | null} section
 * @returns {string[]}
 */
export function itemsOf(section) {
  return (section ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*[-*]\s+(\[[ xX]\]\s+)?/, "").trim())
    .filter(Boolean);
}

/**
 * Ce qu'il faut savoir pour attaquer le ticket en TDD.
 * @param {string | null | undefined} body
 */
export function ticketBrief(body) {
  return {
    owned: ownedPaths(body),
    criteria: itemsOf(sectionOf(body, "Critères d'acceptation")),
    tests: itemsOf(sectionOf(body, "Tests")),
  };
}

/**
 * @param {string} path chemin relatif à la racine du dépôt
 * @param {string[]} globs chemins possédés (`**`, `*`, `?`, `{a,b}` ; un dossier se termine par « / »)
 */
export function isOwned(path, globs) {
  const normalized = path.replaceAll("\\", "/");
  return globs.some((glob) => globToRegExp(glob).test(normalized));
}

/**
 * Paires de chemins qui se recoupent entre deux tickets (approche prudente : préfixes communs des globs).
 * @param {string[]} mine
 * @param {string[]} theirs
 * @returns {[string, string][]}
 */
export function findOverlaps(mine, theirs) {
  return mine.flatMap((a) => theirs.filter((b) => overlaps(a, b)).map((b) => /** @type {[string, string]} */ ([a, b])));
}

/**
 * @param {string} a
 * @param {string} b
 */
function overlaps(a, b) {
  const [ga, gb] = [asGlob(a), asGlob(b)];
  const [aIsGlob, bIsGlob] = [GLOB_CHARS.test(ga), GLOB_CHARS.test(gb)];
  if (!aIsGlob && !bIsGlob) return ga === gb;
  if (!aIsGlob) return globToRegExp(gb).test(ga);
  if (!bIsGlob) return globToRegExp(ga).test(gb);
  const [pa, pb] = [staticPrefix(ga), staticPrefix(gb)];
  return pa.startsWith(pb) || pb.startsWith(pa);
}

/** Un dossier « src/x/ » désigne tout son contenu. @param {string} path */
const asGlob = (path) => (path.endsWith("/") ? `${path}**` : path);

/** @param {string} glob */
const staticPrefix = (glob) => glob.slice(0, glob.search(GLOB_CHARS));

/**
 * Les crochets restent littéraux : ils servent aux routes dynamiques de Next (« [id] »).
 * @param {string} glob
 */
function globToRegExp(glob) {
  const source = asGlob(glob)
    .split(/(\*\*\/|\*\*|\*|\?|\{|\}|,)/)
    .map((part, index, parts) => translateGlobPart(part, braceDepth(parts, index)))
    .join("");
  return new RegExp(`^${source}$`);
}

/**
 * @param {string} part
 * @param {number} depth nombre d'accolades ouvertes avant ce morceau
 */
function translateGlobPart(part, depth) {
  const tokens = { "**/": "(?:.*/)?", "**": ".*", "*": "[^/]*", "?": "[^/]", "{": "(?:", "}": ")" };
  if (part in tokens) return tokens[/** @type {keyof typeof tokens} */ (part)];
  if (part === ",") return depth > 0 ? "|" : ",";
  return part.replace(/[.+^$()|[\]\\]/g, "\\$&");
}

/**
 * @param {string[]} parts
 * @param {number} index
 */
function braceDepth(parts, index) {
  return parts.slice(0, index).reduce((depth, part) => depth + (part === "{" ? 1 : 0) - (part === "}" ? 1 : 0), 0);
}

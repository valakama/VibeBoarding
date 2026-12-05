// @ts-check
// `node scripts/harness/bin/doctor.mjs [--fix]` : vérifie qu'un poste (humain ou agent) est prêt à suivre le workflow de l'équipe.

import { findStatusOption } from "./issue-status.mjs";
import { TAKEN_LABEL } from "./ticket.mjs";

const HOOKS_PATH = ".githooks";
const MIN_NODE = [22, 12];
const CI_NODE_MAJOR = 26;

/**
 * @typedef {{ level: "ok" | "warn" | "error", message: string }} Check
 * @typedef {{
 *   authStatus: () => { status: number, output: string },
 *   labelNames: () => string[],
 *   repository: () => { owner: string, name: string },
 *   issueStatuses: (repo: { owner: string, name: string }) => { id: string, name: string }[],
 * }} DoctorGitHub
 */

/**
 * @param {{
 *   argv: string[],
 *   git: { config: (key: string) => string, hooksPath: () => string, setHooksPath: (path: string) => void, currentBranch: () => string },
 *   github: DoctorGitHub,
 *   nodeVersion: string,
 *   hasNodeModules: boolean,
 *   log: (line: string) => void,
 * }} deps
 * @returns {number} code de sortie
 */
export function doctor({ argv, git, github, nodeVersion, hasNodeModules, log }) {
  const fix = argv.includes("--fix");
  const checks = [
    checkNode(nodeVersion),
    hasNodeModules ? ok("Dépendances installées") : warn("Dépendances absentes : lance `pnpm install`."),
    checkGitIdentity(git),
    checkHooks(git, fix),
    ...checkGitHub(github),
  ];
  const icons = { ok: "✔", warn: "⚠", error: "✖" };
  log("Diagnostic du harness VibeBoarding");
  for (const check of checks) log(`  ${icons[check.level]} ${check.message}`);
  const failed = checks.some((check) => check.level === "error");
  log(failed ? "\n✖ Poste pas encore prêt : corrige les points ✖ ci-dessus." : "\n✔ Poste prêt : prends un ticket avec le skill /ticket (ou `node scripts/harness/bin/take-ticket.mjs <numéro>`).");
  return failed ? 1 : 0;
}

/** @param {string} message @returns {Check} */
const ok = (message) => ({ level: "ok", message });
/** @param {string} message @returns {Check} */
const warn = (message) => ({ level: "warn", message });
/** @param {string} message @returns {Check} */
const error = (message) => ({ level: "error", message });

/** @param {string} version */
function checkNode(version) {
  const [major, minor] = version.split(".").map(Number);
  if (major < MIN_NODE[0] || (major === MIN_NODE[0] && minor < MIN_NODE[1])) {
    return error(`Node ${version} trop ancien : il faut Node ${MIN_NODE.join(".")}+ (la CI utilise Node ${CI_NODE_MAJOR}).`);
  }
  if (major !== CI_NODE_MAJOR) return warn(`Node ${version} : la CI et Docker utilisent Node ${CI_NODE_MAJOR}, aligne-toi si possible.`);
  return ok(`Node ${version}`);
}

/** @param {{ config: (key: string) => string }} git */
function checkGitIdentity(git) {
  const missing = ["user.name", "user.email"].filter((key) => git.config(key) === "");
  if (missing.length > 0) {
    return error(`Identité git incomplète (${missing.join(", ")}) : git config --global user.name "Prénom Nom" et user.email <e-mail lié à GitHub>.`);
  }
  return ok(`Identité git : ${git.config("user.name")} <${git.config("user.email")}>`);
}

/**
 * @param {{ hooksPath: () => string, setHooksPath: (path: string) => void }} git
 * @param {boolean} fix
 */
function checkHooks(git, fix) {
  if (git.hooksPath() === HOOKS_PATH) return ok("Hooks Git actifs (.githooks)");
  if (fix) {
    git.setHooksPath(HOOKS_PATH);
    return ok("Hooks Git activés (.githooks)");
  }
  return error("Hooks Git inactifs : lance `node scripts/harness/bin/doctor.mjs --fix`.");
}

/** @param {DoctorGitHub} github @returns {Check[]} */
function checkGitHub(github) {
  let auth;
  try {
    auth = github.authStatus();
  } catch {
    return [error("CLI GitHub (gh) introuvable : installe-la depuis https://cli.github.com puis `gh auth login`.")];
  }
  if (auth.status !== 0) return [error("gh n'est pas connecté : lance `gh auth login`.")];
  return [ok("gh connecté à GitHub"), checkTakenLabel(github), checkIssueStatuses(github)];
}

/** @param {DoctorGitHub} github */
function checkTakenLabel(github) {
  try {
    if (github.labelNames().includes(TAKEN_LABEL)) return ok(`Étiquette « ${TAKEN_LABEL} » présente sur le dépôt`);
    return warn(`Étiquette « ${TAKEN_LABEL} » absente du dépôt : demande au propriétaire de la créer (take-ticket la pose).`);
  } catch {
    return warn("Étiquettes du dépôt illisibles : vérifie ton accès au dépôt (gh repo view).");
  }
}

/** @param {DoctorGitHub} github */
function checkIssueStatuses(github) {
  try {
    const statuses = github.issueStatuses(github.repository());
    const missing = Object.entries({ inProgress: "In progress", inReview: "In review" })
      .filter(([category]) => !findStatusOption(statuses, /** @type {any} */ (category)))
      .map(([, name]) => name);
    if (missing.length === 0) return ok("Statuts natifs des tickets disponibles (In progress, In review)");
    if (missing.length === 2) return warn("Statuts natifs des tickets indisponibles : seule l'étiquette « en cours » signalera un ticket pris.");
    return warn(`Statut natif absent : ${missing.join(", ")}. Ajoute-le dans les réglages des tickets du dépôt.`);
  } catch {
    return warn("Statuts natifs des tickets illisibles (fonctionnalité GitHub en préversion) : l'étiquette « en cours » suffit.");
  }
}

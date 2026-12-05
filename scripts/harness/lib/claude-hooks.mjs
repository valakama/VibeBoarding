// @ts-check
// Logique des hooks Claude Code du harness. Les entrées/sorties suivent le protocole des hooks :
// https://code.claude.com/docs/en/hooks — les points d'entrée sont dans scripts/harness/bin/claude/.

import { evaluateCommand } from "./command-guard.mjs";
import { isProtectedBranch, parseBranchName } from "./conventions.mjs";
import { classifyChanges } from "./tdd.mjs";

const HOOKS_PATH = ".githooks";
const MAX_LISTED_FILES = 8;

/**
 * @param {"deny" | "ask"} decision
 * @param {string} reason
 */
function preToolUse(decision, reason) {
  return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: decision, permissionDecisionReason: reason } };
}

/**
 * PreToolUse sur Bash/PowerShell : applique le garde-fou des commandes.
 * @param {any} input
 * @param {{ getCurrentBranch: () => string }} context
 */
export function guardBash(input, context) {
  const command = input?.tool_input?.command;
  if (typeof command !== "string") return null;
  const verdict = evaluateCommand(command, context);
  if (verdict.decision === "allow" || !verdict.reason) return null;
  return preToolUse(verdict.decision, verdict.reason);
}

/**
 * PreToolUse sur Edit/Write/MultiEdit/NotebookEdit : aucune modification du dépôt tant qu'on est sur main.
 * @param {any} input
 * @param {{ toplevel: (directory: string) => string | null, currentBranch: (toplevel: string) => string, isIgnored: (toplevel: string, relativePath: string) => boolean }} repo
 *   toplevel renvoie null hors d'un dépôt ou pour un dossier qui n'existe pas encore
 */
export function guardEdit(input, repo) {
  const edited = editedFile(input);
  if (!edited) return null;
  const filePath = absolute(edited.filePath, edited.cwd);
  // Le dépôt du fichier d'abord : dans un worktree, la session peut tourner ailleurs (sur main).
  const toplevel = repo.toplevel(filePath.slice(0, filePath.lastIndexOf("/"))) ?? repo.toplevel(edited.cwd);
  if (!toplevel) return null;
  const relativePath = relativeInside(toplevel, filePath);
  if (relativePath === null || !isProtectedBranch(repo.currentBranch(toplevel))) return null;
  if (repo.isIgnored(toplevel, relativePath)) return null;
  return preToolUse(
    "deny",
    "Tu es sur main : aucune modification du dépôt n'est autorisée ici. Prends d'abord un ticket avec le skill /ticket (ou `node scripts/harness/bin/take-ticket.mjs <numéro>`) : il vérifie que le ticket est libre, te l'assigne avec « en cours », le passe In progress et crée la branche dédiée.",
  );
}

/** @param {any} input */
function editedFile(input) {
  const tool = input?.tool_input ?? {};
  const filePath = tool.file_path ?? tool.notebook_path;
  return typeof filePath === "string" ? { filePath, cwd: input.cwd ?? process.cwd() } : null;
}

/**
 * SessionStart : rappelle le contexte de travail et active les hooks Git si besoin.
 * @param {any} _input
 * @param {{ git: { currentBranch: () => string, hooksPath: () => string, setHooksPath: (path: string) => void }, hasGitHooksDir: boolean }} deps
 * @returns {string} contexte ajouté à la session
 */
export function sessionStart(_input, { git, hasGitHooksDir }) {
  const lines = [];
  if (hasGitHooksDir && git.hooksPath() !== HOOKS_PATH) {
    git.setHooksPath(HOOKS_PATH);
    lines.push("Hooks Git activés pour ce dépôt (core.hooksPath=.githooks).");
  }
  lines.push(branchContext(git.currentBranch()));
  lines.push(
    "Rappels : ticket pris via /ticket · seulement les fichiers « Possède » du ticket · TDD (test rouge d'abord, /tdd) · lint, typecheck et tests verts avant push · PR via /pr-open, relue par quelqu'un d'autre (/pr-review) · un agent ne fusionne jamais. Détails : docs/engineering/harness.md.",
  );
  return `[Harness VibeBoarding]\n${lines.join("\n")}`;
}

/** @param {string} branch */
function branchContext(branch) {
  if (isProtectedBranch(branch)) {
    return `⚠️ Tu es sur ${branch} : aucune modification n'y est autorisée. Pour travailler, prends un ticket avec /ticket <numéro>.`;
  }
  const parsed = parseBranchName(branch);
  if (parsed) return `Branche ${branch} → ticket #${parsed.issueNumber} (gh issue view ${parsed.issueNumber}).`;
  return `⚠️ Branche « ${branch} » hors convention <numéro>-<slug> : rattache ce travail à un ticket (/ticket).`;
}

/**
 * Stop : rappelle la règle TDD quand du code de production a changé sans aucun test sur la branche,
 * une seule fois par session (Stop se déclenche à chaque fin de tour : pas de harcèlement, pas de boucle).
 * @param {any} input
 * @param {{ changedFiles: () => string[], readState: () => string | null, writeState: (value: string) => void }} deps
 */
export function stopTdd(input, { changedFiles, readState, writeState }) {
  if (input?.stop_hook_active) return null;
  const { production, tests } = classifyChanges(changedFiles());
  if (production.length === 0 || tests.length > 0) return null;
  const session = String(input?.session_id ?? "");
  if (readState() === session) return null;
  writeState(session);
  const listed = production.slice(0, MAX_LISTED_FILES).join(", ");
  const more = production.length > MAX_LISTED_FILES ? ` (+${production.length - MAX_LISTED_FILES})` : "";
  return {
    decision: "block",
    reason: `TDD : du code de production a changé sans aucun test sur cette branche (${listed}${more}). Écris d'abord le test qui échoue (unitaire *.test.ts(x) ou e2e Playwright), puis le code minimal qui le fait passer (skill /tdd). S'il s'agit d'un pur refactoring déjà couvert, dis-le explicitement en citant les tests qui le couvrent.`,
  };
}

/**
 * @param {string} filePath
 * @param {string} cwd
 */
function absolute(filePath, cwd) {
  const normalized = toPosix(filePath);
  return /^([a-zA-Z]:)?\//.test(normalized) ? normalized : `${toPosix(cwd).replace(/\/$/, "")}/${normalized}`;
}

/**
 * Chemin relatif de child dans parent, ou null s'il est en dehors.
 * @param {string} parent
 * @param {string} child
 */
function relativeInside(parent, child) {
  const base = toPosix(parent).replace(/\/$/, "");
  const target = toPosix(child);
  const windows = /^[a-zA-Z]:\//.test(base);
  const [b, t] = windows ? [base.toLowerCase(), target.toLowerCase()] : [base, target];
  return t.startsWith(`${b}/`) ? target.slice(base.length + 1) : null;
}

/** @param {string} value */
const toPosix = (value) => value.replaceAll("\\", "/");

// @ts-check
// Retrouve chaque appel à git ou gh dans une commande, même enveloppé : sous-shell « ( … ) », bloc « { …; } »,
// capture « x=$(…) », mot-clé « then », affectation PowerShell « $r = … », « timeout 60 … », « bash -c "…" ».

import { splitCommandSegments } from "./shell-words.mjs";

const PROGRAMS = new Set(["git", "gh"]);
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "pwsh", "powershell", "cmd"]);
const SHELL_COMMAND_FLAGS = new Set(["-c", "-command", "/c", "/k"]);

/**
 * @typedef {{ program: "git" | "gh", args: string[], environment: string[] }} ProgramCall
 */

/**
 * @param {string} command
 * @returns {ProgramCall[]} dans l'ordre d'exécution
 */
export function findProgramCalls(command) {
  return splitCommandSegments(command).flatMap(callsInSegment);
}

/** @param {string[]} words */
function callsInSegment(words) {
  const cleaned = words.map(cleanWord);
  /** @type {ProgramCall[]} */
  const calls = [];
  cleaned.forEach((word, index) => {
    const program = programName(word);
    if (PROGRAMS.has(program)) {
      calls.push({ program: /** @type {"git" | "gh"} */ (program), args: cleaned.slice(index + 1), environment: cleaned.slice(0, index) });
    } else if (SHELLS.has(program)) {
      calls.push(...nestedCalls(words.slice(index + 1)));
    }
  });
  return calls;
}

/** Contenu de « bash -c "…" », « pwsh -Command "…" », « cmd /c … ». @param {string[]} args */
function nestedCalls(args) {
  const flagIndex = args.findIndex((word) => SHELL_COMMAND_FLAGS.has(word.toLowerCase()));
  if (flagIndex === -1) return [];
  return findProgramCalls(args.slice(flagIndex + 1).join(" "));
}

/**
 * Retire l'enrobage shell d'un mot : « x=$(git » → « git », « main) » → « main », « --no`-verify » → « --no-verify ».
 * @param {string} word
 */
export function cleanWord(word) {
  const unwrapped = word
    .replace(/^\$?[A-Za-z_]\w*=(?=\$\(|`)/, "")
    .replace(/^(\$\(|[({!`])+/, "")
    .replace(/[)}`;]+$/, "");
  return unwrapped.startsWith("-") ? unwrapped.replaceAll("`", "") : unwrapped;
}

/** @param {string} word ex. « /usr/bin/git » ou « git.exe » */
export function programName(word) {
  return (word.split(/[\\/]/).pop() ?? word).replace(/\.exe$/i, "").toLowerCase();
}

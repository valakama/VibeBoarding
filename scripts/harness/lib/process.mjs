// @ts-check
// Exécution de commandes externes sans shell (pas d'injection, même comportement sous Windows et macOS).

import { spawnSync } from "node:child_process";

/** @typedef {{ status: number, stdout: string, stderr: string }} CommandResult */
/** @typedef {(command: string, args: string[], options?: { cwd?: string, input?: string }) => CommandResult} Runner */

/** @type {Runner} */
export function runCommand(command, args, { cwd, input } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    input,
    encoding: "utf8",
    windowsHide: true,
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.error) throw result.error;
  return { status: result.status ?? 1, stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

/**
 * Exécute en affichant la sortie en direct (commandes longues : push avec hooks, vérifications).
 * @param {string} command
 * @param {string[]} args
 * @param {{ cwd?: string }} [options]
 * @returns {number} code de sortie
 */
export function runAttached(command, args, { cwd } = {}) {
  const result = spawnSync(command, args, { cwd, stdio: "inherit", windowsHide: true });
  if (result.error) throw result.error;
  return result.status ?? 1;
}

export class CommandError extends Error {
  /**
   * @param {string} command
   * @param {string[]} args
   * @param {CommandResult} result
   */
  constructor(command, args, result) {
    const details = (result.stderr || result.stdout).trim();
    super(`« ${command} ${args.join(" ")} » a échoué (code ${result.status})${details ? ` : ${details}` : ""}`);
    this.name = "CommandError";
    this.result = result;
  }
}

/**
 * Exécute et renvoie la sortie standard, ou lève une CommandError.
 * @param {Runner} run
 * @param {string} command
 * @param {string[]} args
 * @param {{ cwd?: string, input?: string }} [options]
 */
export function runOrThrow(run, command, args, options) {
  const result = run(command, args, options);
  if (result.status !== 0) throw new CommandError(command, args, result);
  return result.stdout;
}

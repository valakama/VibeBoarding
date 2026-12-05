// @ts-check
// Colle d'entrée/sortie partagée par les points d'entrée du harness (non testée unitairement :
// toute la logique vit dans scripts/harness/lib/).

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { CommandError } from "../lib/process.mjs";

export const consoleLogger = {
  /** @param {string} message */
  info: (message) => console.log(message),
  /** @param {string} message */
  warn: (message) => console.warn(message),
  /** @param {string} message */
  error: (message) => console.error(message),
};

/** @returns {Promise<string>} */
export async function readStdin() {
  if (process.stdin.isTTY) return "";
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8");
}

/**
 * Exécute un hook Claude Code : lit l'entrée JSON, écrit la réponse JSON.
 * En cas de bug du harness, laisse passer (le hook ne doit jamais bloquer l'agent par erreur) :
 * les hooks Git et la CI restent les remparts.
 * @param {(input: any) => unknown} handler
 */
export async function runClaudeHook(handler) {
  try {
    const raw = await readStdin();
    const output = await handler(raw.trim() ? JSON.parse(raw) : {});
    if (output !== null && output !== undefined) process.stdout.write(JSON.stringify(output));
  } catch (error) {
    process.stderr.write(`[harness] hook ignoré suite à une erreur : ${error instanceof Error ? error.message : String(error)}\n`);
  }
}

/**
 * Exécute une commande CLI du harness en transformant les erreurs gh/git en message lisible.
 * @param {() => number} main
 */
export function runCli(main) {
  try {
    process.exitCode = main();
  } catch (error) {
    const message = error instanceof CommandError || error instanceof Error ? error.message : String(error);
    console.error(`✖ ${message}`);
    process.exitCode = 1;
  }
}

/**
 * Lance l'exécutable Node d'un paquet installé (eslint, vitest…) sans passer par un shell.
 * @param {string} packageName
 * @param {string[]} args
 * @returns {number} code de sortie
 */
export function runPackageBin(packageName, args) {
  const require = createRequire(join(process.cwd(), "package.json"));
  const manifestPath = require.resolve(`${packageName}/package.json`);
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const bin = typeof manifest.bin === "string" ? manifest.bin : manifest.bin[packageName];
  const result = spawnSync(process.execPath, [join(dirname(manifestPath), bin), ...args], { stdio: "inherit" });
  return result.status ?? 1;
}

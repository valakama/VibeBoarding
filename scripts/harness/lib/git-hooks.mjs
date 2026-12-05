// @ts-check
// Logique des hooks Git (.githooks/) : s'applique à tout le monde, humains comme agents.

import { BRANCH_EXAMPLE, isProtectedBranch, parseBranchName } from "./conventions.mjs";

const CODE_FILE = /\.(ts|tsx|mts|cts|js|jsx|mjs|cjs)$/;

/** @typedef {{ error: (message: string) => void, warn: (message: string) => void, info: (message: string) => void }} Logger */

/**
 * @param {{
 *   currentBranch: () => string,
 *   stagedFiles: () => string[],
 *   runEslint: (files: string[]) => number,
 *   runRelatedTests: (files: string[]) => number,
 *   log: Logger,
 * }} deps
 * @returns {number} code de sortie
 */
export function preCommit({ currentBranch, stagedFiles, runEslint, runRelatedTests, log }) {
  const branch = currentBranch();
  if (isProtectedBranch(branch)) {
    log.error(
      `✖ Commit refusé : on ne commite jamais sur ${branch}. Prends un ticket (skill /ticket ou \`node scripts/harness/bin/take-ticket.mjs <numéro>\`), puis commite sur sa branche.`,
    );
    return 1;
  }
  if (branch !== "HEAD" && !parseBranchName(branch)) {
    log.warn(`⚠ Branche « ${branch} » hors convention <numéro>-<slug> (ex. ${BRANCH_EXAMPLE}) : la PR sera refusée par la CI.`);
  }
  const files = stagedFiles().filter((file) => CODE_FILE.test(file));
  if (files.length === 0) return 0;
  if (runEslint(files) !== 0) {
    log.error("✖ Lint en échec sur les fichiers indexés : corrige-les (`pnpm lint`), puis recommite.");
    return 1;
  }
  if (runRelatedTests(files) !== 0) {
    log.error("✖ Des tests liés aux fichiers indexés échouent : on ne commite que du vert (TDD).");
    return 1;
  }
  return 0;
}

/**
 * @param {{ refs: string[], log: Logger }} deps lignes reçues par git sur l'entrée standard
 * @returns {number}
 */
export function prePush({ refs, log }) {
  const protectedTarget = refs
    .map((line) => line.trim().split(/\s+/)[2])
    .find((remoteRef) => remoteRef && isProtectedBranch(remoteRef.replace(/^refs\/heads\//, "")));
  if (!protectedTarget) return 0;
  log.error(
    `✖ Push refusé vers ${protectedTarget} : tout passe par une Pull Request relue par quelqu'un d'autre. Depuis ta branche de ticket : skill /pr-open (ou \`node scripts/harness/bin/open-pr.mjs\`).`,
  );
  return 1;
}

// @ts-check
// Adaptateur git : la seule porte d'entrée du harness vers le dépôt local.

import { runAttached, runCommand, runOrThrow } from "./process.mjs";

/**
 * @param {{ cwd?: string, run?: import("./process.mjs").Runner, attached?: typeof runAttached }} [options]
 */
export function createGit({ cwd, run = runCommand, attached = runAttached } = {}) {
  /** @param {string[]} args */
  const git = (...args) => runOrThrow(run, "git", args, { cwd }).trim();
  /** @param {string[]} args */
  const succeeds = (...args) => run("git", args, { cwd }).status === 0;
  /** @param {string} output */
  const nulSeparated = (output) => output.split("\0").filter(Boolean);

  return {
    toplevel: () => {
      const result = run("git", ["rev-parse", "--show-toplevel"], { cwd });
      return result.status === 0 ? result.stdout.trim() : null;
    },
    /** « HEAD » quand la tête est détachée (rebase en cours…). Fonctionne aussi sans aucun commit. */
    currentBranch: () => git("branch", "--show-current") || "HEAD",
    isClean: () => git("status", "--porcelain") === "",
    stagedFiles: () => nulSeparated(runOrThrow(run, "git", ["diff", "--cached", "--name-only", "--diff-filter=ACMR", "-z"], { cwd })),
    /** Fichiers modifiés non commités, fichiers non suivis compris. */
    uncommittedFiles: () =>
      nulSeparated(runOrThrow(run, "git", ["status", "--porcelain=v1", "-z", "--untracked-files=all"], { cwd }))
        .filter((entry) => /^[ MADRCU?!]{2} /.test(entry))
        .map((entry) => entry.slice(3)),
    /** @param {string} base ex. « origin/main » */
    filesChangedSince: (base) => {
      const mergeBase = run("git", ["merge-base", base, "HEAD"], { cwd });
      if (mergeBase.status !== 0) return [];
      return nulSeparated(runOrThrow(run, "git", ["diff", "--name-only", "--no-renames", "-z", mergeBase.stdout.trim(), "HEAD"], { cwd }));
    },
    /** @param {string} relativePath */
    isIgnored: (relativePath) => succeeds("check-ignore", "-q", "--", relativePath),
    hooksPath: () => run("git", ["config", "--get", "core.hooksPath"], { cwd }).stdout.trim(),
    /** @param {string} path */
    setHooksPath: (path) => {
      git("config", "core.hooksPath", path);
    },
    /** @param {string} key */
    config: (key) => run("git", ["config", "--get", key], { cwd }).stdout.trim(),
    /** @param {string} name */
    gitPath: (name) => git("rev-parse", "--git-path", name),
    /** @param {string} branch */
    fetch: (branch) => {
      git("fetch", "origin", branch);
    },
    /** @param {string} ref */
    behindCount: (ref) => Number(git("rev-list", "--count", `HEAD..${ref}`)),
    /** @param {string} ref */
    aheadCount: (ref) => Number(git("rev-list", "--count", `${ref}..HEAD`)),
    /** @param {string} branch */
    localBranchExists: (branch) => succeeds("show-ref", "--verify", "--quiet", `refs/heads/${branch}`),
    /** @param {string} branch */
    switchTo: (branch) => {
      git("switch", branch);
    },
    /** @param {string} branch crée la branche locale qui suit origin/<branch> */
    switchTracking: (branch) => {
      git("switch", "--track", `origin/${branch}`);
    },
    /** Pousse la branche courante ; le hook pre-push lance `pnpm verify`. @returns {number} */
    pushCurrentBranch: () => attached("git", ["push", "-u", "origin", "HEAD"], { cwd }),
  };
}

/** @typedef {ReturnType<typeof createGit>} Git */

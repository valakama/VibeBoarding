#!/usr/bin/env node
// @ts-check
// Hook Git pre-commit — voir scripts/harness/lib/git-hooks.mjs
import { createGit } from "../../lib/git.mjs";
import { preCommit } from "../../lib/git-hooks.mjs";
import { consoleLogger, runCli, runPackageBin } from "../runtime.mjs";

const MAX_LISTED_FILES = 150;
const git = createGit();

runCli(() =>
  preCommit({
    currentBranch: () => git.currentBranch(),
    stagedFiles: () => git.stagedFiles(),
    runEslint: (files) =>
      runPackageBin("eslint", ["--no-warn-ignored", ...(files.length > MAX_LISTED_FILES ? [] : files)]),
    runRelatedTests: (files) =>
      runPackageBin("vitest", files.length > MAX_LISTED_FILES ? ["run"] : ["related", "--run", "--passWithNoTests", ...files]),
    log: consoleLogger,
  }),
);

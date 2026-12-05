#!/usr/bin/env node
// @ts-check
// Hook Claude Code Stop : rappel TDD quand du code de production change sans test (une fois par session).
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { HARNESS_CONFIG } from "../../config.mjs";
import { stopTdd } from "../../lib/claude-hooks.mjs";
import { createGit } from "../../lib/git.mjs";
import { runClaudeHook } from "../runtime.mjs";

await runClaudeHook((input) => {
  const toplevel = createGit({ cwd: input.cwd }).toplevel();
  if (!toplevel) return null;
  const git = createGit({ cwd: toplevel });
  const statePath = resolve(toplevel, git.gitPath("harness-tdd-nudge"));
  return stopTdd(input, {
    changedFiles: () => [...new Set([...git.uncommittedFiles(), ...git.filesChangedSince(`origin/${HARNESS_CONFIG.baseBranch}`)])],
    readState: () => (existsSync(statePath) ? readFileSync(statePath, "utf8") : null),
    writeState: (value) => writeFileSync(statePath, value, "utf8"),
  });
});

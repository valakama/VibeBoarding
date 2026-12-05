#!/usr/bin/env node
// @ts-check
// Hook Claude Code SessionStart : contexte de travail + activation des hooks Git.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { sessionStart } from "../../lib/claude-hooks.mjs";
import { createGit } from "../../lib/git.mjs";
import { runClaudeHook } from "../runtime.mjs";

await runClaudeHook((input) => {
  const toplevel = createGit({ cwd: input.cwd }).toplevel();
  if (!toplevel) return null;
  const additionalContext = sessionStart(input, {
    git: createGit({ cwd: toplevel }),
    hasGitHooksDir: existsSync(join(toplevel, ".githooks")),
  });
  return { hookSpecificOutput: { hookEventName: "SessionStart", additionalContext } };
});

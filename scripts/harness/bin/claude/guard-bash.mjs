#!/usr/bin/env node
// @ts-check
// Hook Claude Code PreToolUse (Bash, PowerShell) — voir scripts/harness/lib/command-guard.mjs
import { guardBash } from "../../lib/claude-hooks.mjs";
import { createGit } from "../../lib/git.mjs";
import { runClaudeHook } from "../runtime.mjs";

await runClaudeHook((input) => guardBash(input, { getCurrentBranch: () => createGit({ cwd: input.cwd }).currentBranch() }));

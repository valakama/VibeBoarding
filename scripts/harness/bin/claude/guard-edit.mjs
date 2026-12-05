#!/usr/bin/env node
// @ts-check
// Hook Claude Code PreToolUse (Edit, Write, MultiEdit, NotebookEdit) : pas de modification sur main.
import { guardEdit } from "../../lib/claude-hooks.mjs";
import { createGit } from "../../lib/git.mjs";
import { runClaudeHook } from "../runtime.mjs";

/** Racine du dépôt qui contient ce dossier, ou null (hors dépôt, ou dossier pas encore créé). @param {string} directory */
function toplevel(directory) {
  try {
    return createGit({ cwd: directory }).toplevel();
  } catch {
    return null;
  }
}

await runClaudeHook((input) =>
  guardEdit(input, {
    toplevel,
    currentBranch: (root) => createGit({ cwd: root }).currentBranch(),
    isIgnored: (root, relativePath) => createGit({ cwd: root }).isIgnored(relativePath),
  }),
);

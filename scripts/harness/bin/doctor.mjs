#!/usr/bin/env node
// @ts-check
// node scripts/harness/bin/doctor.mjs [--fix] — voir scripts/harness/lib/doctor.mjs
import { existsSync } from "node:fs";
import { join } from "node:path";
import { doctor } from "../lib/doctor.mjs";
import { createGit } from "../lib/git.mjs";
import { createGitHub } from "../lib/github.mjs";
import { runCli } from "./runtime.mjs";

const git = createGit();

runCli(() =>
  doctor({
    argv: process.argv.slice(2),
    git,
    github: createGitHub(),
    nodeVersion: process.versions.node,
    hasNodeModules: existsSync(join(git.toplevel() ?? ".", "node_modules")),
    log: (line) => console.log(line),
  }),
);

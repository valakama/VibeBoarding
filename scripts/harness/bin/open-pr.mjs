#!/usr/bin/env node
// @ts-check
// node scripts/harness/bin/open-pr.mjs — voir scripts/harness/lib/open-pr.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { HARNESS_CONFIG } from "../config.mjs";
import { createGit } from "../lib/git.mjs";
import { createGitHub } from "../lib/github.mjs";
import { openPr } from "../lib/open-pr.mjs";
import { consoleLogger, runCli } from "./runtime.mjs";

const git = createGit();

runCli(() =>
  openPr({
    argv: process.argv.slice(2),
    github: createGitHub(),
    git,
    io: {
      readFile: (path) => readFileSync(resolve(path), "utf8"),
      readTemplate: () => readFileSync(join(git.toplevel() ?? ".", ".github", "pull_request_template.md"), "utf8"),
      writeTempFile: (content) => {
        const path = join(tmpdir(), `vibeboarding-pr-${process.pid}.md`);
        writeFileSync(path, content, "utf8");
        return path;
      },
    },
    log: consoleLogger,
    config: HARNESS_CONFIG,
  }),
);

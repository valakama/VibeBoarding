#!/usr/bin/env node
// @ts-check
// node scripts/harness/bin/take-ticket.mjs <numéro> — voir scripts/harness/lib/take-ticket.mjs
import { HARNESS_CONFIG } from "../config.mjs";
import { createGit } from "../lib/git.mjs";
import { createGitHub } from "../lib/github.mjs";
import { takeTicket } from "../lib/take-ticket.mjs";
import { consoleLogger, runCli } from "./runtime.mjs";

runCli(() =>
  takeTicket({
    argv: process.argv.slice(2),
    github: createGitHub(),
    git: createGit(),
    log: consoleLogger,
    config: HARNESS_CONFIG,
  }),
);

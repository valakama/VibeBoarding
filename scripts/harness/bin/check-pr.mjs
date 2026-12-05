#!/usr/bin/env node
// @ts-check
// Vérification d'hygiène d'une PR en CI (.github/workflows/pr-hygiene.yml).
import { readFileSync } from "node:fs";
import { runPullRequestCheck } from "../lib/check-pr.mjs";

const eventPath = process.env.GITHUB_EVENT_PATH;
const event = eventPath ? JSON.parse(readFileSync(eventPath, "utf8")) : {};
process.exitCode = runPullRequestCheck({ event, log: (line) => console.log(line) });

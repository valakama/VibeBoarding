#!/usr/bin/env node
// @ts-check
// Hook Git pre-push (partie « refs ») — la vérification complète (pnpm verify) est lancée par .githooks/pre-push.
import { prePush } from "../../lib/git-hooks.mjs";
import { consoleLogger, readStdin } from "../runtime.mjs";

const refs = (await readStdin()).split(/\r?\n/);
process.exitCode = prePush({ refs, log: consoleLogger });

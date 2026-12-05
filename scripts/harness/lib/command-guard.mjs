// @ts-check
// Garde-fou des commandes lancées par les agents (hook PreToolUse de Claude Code).
// Refuse ce qui casserait l'hygiène Git de l'équipe, demande confirmation pour ce qui est destructeur.
// Défense en profondeur : les hooks Git, la CI et la protection de main restent les vrais remparts.

import { isProtectedBranch, parseBranchName } from "./conventions.mjs";
import { findProgramCalls } from "./command-scan.mjs";

/** @typedef {{ decision: "allow" | "ask" | "deny", reason?: string }} Verdict */
/** @typedef {() => string} BranchReader */

const HOOKS_PATH = ".githooks";

export const MESSAGES = Object.freeze({
  hooksBypass:
    "Contournement des hooks Git interdit (--no-verify, core.hooksPath…). Les hooks font respecter les conventions et la qualité (lint, tests) : corrige la cause du refus au lieu de la contourner.",
  protectedPush:
    "Push direct vers main interdit : tout changement passe par une branche de ticket et une Pull Request relue par quelqu'un d'autre. Depuis ta branche de ticket : skill /pr-open (ou `node scripts/harness/bin/open-pr.mjs`).",
  forcePush:
    "Push forcé interdit (--force, -f, +refspec) : il peut écraser le travail d'un collègue. Sur ta propre branche après un rebase, utilise `git push --force-with-lease`.",
  commitOnProtected:
    "Tu es sur main : on n'y commite jamais directement. Prends d'abord un ticket avec le skill /ticket (ou `node scripts/harness/bin/take-ticket.mjs <numéro>`) : il vérifie qu'il est libre, te l'assigne, pose « en cours », le passe In progress et crée la branche dédiée.",
  branchName:
    "Nom de branche attendu : <numéro>-<slug> (ex. 17-accueil-onboarde), une branche par ticket. Le plus sûr : skill /ticket (ou `node scripts/harness/bin/take-ticket.mjs <numéro>`), qui vérifie d'abord que le ticket est libre.",
  mergeAdmin: "Fusion avec --admin interdite : elle contourne les protections de main.",
  mergeAsk:
    "Fusionner une PR est une décision humaine, après relecture par quelqu'un d'autre et CI verte (fusion squash). Un agent ne fusionne jamais.",
  reviewAsk: "Publier une relecture engage l'équipe : vérifie son contenu avant de confirmer.",
  repoDelete: "Suppression du dépôt interdite.",
  apiWrite: "Appel d'API GitHub qui modifie des données : confirmation humaine requise.",
  destructive: "Commande destructrice (perte possible de travail local) : confirmation humaine requise.",
  remoteDelete: "Suppression d'une branche distante : confirmation humaine requise.",
});

const ALLOW = Object.freeze({ decision: "allow" });
const GIT_GLOBAL_OPTIONS_WITH_VALUE = new Set(["-C", "-c", "--config-env", "--git-dir", "--work-tree", "--namespace"]);
/** Sous-commandes qui lancent des hooks et acceptent --no-verify. */
const HOOKED_COMMANDS = new Set(["commit", "push", "merge", "am", "rebase", "cherry-pick", "revert", "pull"]);
/** Options dont la valeur suit (« -m <message> ») : leur valeur n'est jamais une option. */
const OPTIONS_WITH_VALUE = new Set(["-m", "--message", "-F", "--file", "-C", "-c", "-t", "--template", "--author", "--date", "-S", "-G", "-e", "--grep", "--trailer"]);
/** Lettres d'un groupe court de « git commit » qui prennent une valeur (« -am <message> ») : le reste du mot est la valeur. */
const COMMIT_SHORT_WITH_VALUE = "mFCct";
const PUSH_OPTIONS_WITH_VALUE = new Set(["--repo", "-o", "--push-option", "--receive-pack", "--exec"]);
const COMMIT_CREATING_COMMANDS = new Set(["commit", "cherry-pick", "revert", "am"]);
const BRANCH_NON_CREATING_FLAGS = [
  "-d",
  "-D",
  "--delete",
  "-l",
  "--list",
  "-a",
  "--all",
  "-r",
  "--remotes",
  "-v",
  "-vv",
  "--verbose",
  "--contains",
  "--no-contains",
  "--merged",
  "--no-merged",
  "--points-at",
  "--show-current",
  "-u",
  "--set-upstream-to",
  "--unset-upstream",
  "--edit-description",
  "--format",
  "--sort",
];
const BRANCH_RENAME_FLAGS = new Set(["-m", "-M", "--move", "-c", "-C", "--copy"]);

/** @param {string} reason @returns {Verdict} */
const deny = (reason) => ({ decision: "deny", reason });
/** @param {string} reason @returns {Verdict} */
const ask = (reason) => ({ decision: "ask", reason });

/**
 * @param {string} command la commande complète, éventuellement enchaînée (&&, ;, |…)
 * @param {{ getCurrentBranch: BranchReader }} context lu seulement si nécessaire
 * @returns {Verdict}
 */
export function evaluateCommand(command, { getCurrentBranch }) {
  /** @type {Verdict[]} */
  const verdicts = [];
  /** @type {string | undefined} */
  let simulatedBranch;
  const currentBranch = () => (simulatedBranch ??= getCurrentBranch());

  for (const { program, args, environment } of findProgramCalls(command)) {
    if (program === "git") {
      const { verdict, switchedTo } = evaluateGit(args, currentBranch, environment);
      if (verdict) verdicts.push(verdict);
      if (switchedTo) simulatedBranch = switchedTo;
    } else {
      const verdict = evaluateGh(args);
      if (verdict) verdicts.push(verdict);
    }
  }
  return verdicts.find((v) => v.decision === "deny") ?? verdicts.find((v) => v.decision === "ask") ?? ALLOW;
}

/** @param {string} word */
const isOption = (word) => word.startsWith("-");
/** @param {string} word */
const isRedirection = (word) => /^(\d*|&)[<>]/.test(word);
/** @param {string[]} words @param {string} letter */
const hasShortFlag = (words, letter) => words.some((w) => /^-[a-zA-Z]+$/.test(w) && w.includes(letter));
/** @param {string[]} words */
const positionalsOf = (words) => words.filter((w) => !isOption(w) && !isRedirection(w));

/**
 * @param {string[]} args arguments après « git »
 * @param {BranchReader} currentBranch
 * @param {string[]} environment mots qui précèdent « git » (affectations GIT_CONFIG_*…)
 * @returns {{ verdict: Verdict | null, switchedTo?: string }}
 */
function evaluateGit(args, currentBranch, environment) {
  const { configOverrides, subcommand, rest } = parseGitInvocation(args);
  if (configuresHooksThroughEnvironment(environment) || bypassesHooks(configOverrides, subcommand, rest)) return { verdict: deny(MESSAGES.hooksBypass) };
  const rule = GIT_RULES.get(subcommand);
  if (rule) return rule(rest, currentBranch);
  if (COMMIT_CREATING_COMMANDS.has(subcommand) && isProtectedBranch(currentBranch())) {
    return { verdict: deny(MESSAGES.commitOnProtected) };
  }
  return { verdict: null };
}

/** @param {boolean} destructive @returns {{ verdict: Verdict | null }} */
const askIf = (destructive) => ({ verdict: destructive ? ask(MESSAGES.destructive) : null });

/** @type {Map<string, (rest: string[], currentBranch: BranchReader) => { verdict: Verdict | null, switchedTo?: string }>} */
const GIT_RULES = new Map([
  ["push", (rest, currentBranch) => ({ verdict: evaluatePush(rest, currentBranch) })],
  ["checkout", (rest) => evaluateCheckout(rest)],
  ["switch", (rest) => evaluateSwitch(rest)],
  ["branch", (rest) => ({ verdict: evaluateBranch(rest) })],
  ["worktree", (rest) => ({ verdict: rest[0] === "add" ? checkBranchName(valueAfter(rest, ["-b", "-B"])) : null })],
  ["reset", (rest) => askIf(rest.includes("--hard"))],
  ["clean", (rest) => askIf(rest.includes("--force") || hasShortFlag(rest, "f"))],
  ["restore", (rest) => askIf(discardsWorkingTree(rest))],
  ["stash", (rest) => askIf(["drop", "clear"].includes(rest[0]))],
]);

/** @param {string[]} args */
function parseGitInvocation(args) {
  /** @type {string[]} */
  const configOverrides = [];
  let index = 0;
  while (index < args.length && isOption(args[index])) {
    const option = args[index];
    if (option === "-c" || option === "--config-env") configOverrides.push(args[index + 1] ?? "");
    if (option.startsWith("--config-env=")) configOverrides.push(option.slice("--config-env=".length));
    index += GIT_GLOBAL_OPTIONS_WITH_VALUE.has(option) ? 2 : 1;
  }
  return { configOverrides, subcommand: args[index] ?? "", rest: args.slice(index + 1) };
}

/**
 * @param {string[]} configOverrides
 * @param {string} subcommand
 * @param {string[]} rest
 */
function bypassesHooks(configOverrides, subcommand, rest) {
  const overridesHooksPath = configOverrides.some(
    (entry) => entry.toLowerCase().startsWith("core.hookspath") && entry.split("=")[1] !== HOOKS_PATH,
  );
  if (overridesHooksPath) return true;
  const options = optionsOf(rest);
  if (HOOKED_COMMANDS.has(subcommand) && options.some(isNoVerify)) return true;
  if (subcommand === "commit" && options.some((option) => shortGroupHas(option, "n", COMMIT_SHORT_WITH_VALUE))) return true;
  if (subcommand === "config") return changesHooksPath(rest);
  return false;
}

/** « --no-verify » et ses abréviations acceptées par git (« --no-verif », « --no-ve »). @param {string} option */
const isNoVerify = (option) => option.length >= "--no-ve".length && "--no-verify".startsWith(option);

/** Options d'une sous-commande, sans les valeurs (« -m "-n" ») ni ce qui suit « -- ». @param {string[]} rest */
function optionsOf(rest) {
  /** @type {string[]} */
  const options = [];
  for (let index = 0; index < rest.length && rest[index] !== "--"; index += 1) {
    if (OPTIONS_WITH_VALUE.has(rest[index])) index += 1;
    else if (isOption(rest[index])) options.push(rest[index]);
  }
  return options;
}

/**
 * « -anm"msg" » contient -n ; « -mn » non (n est le message).
 * @param {string} option
 * @param {string} letter
 * @param {string} lettersWithValue
 */
function shortGroupHas(option, letter, lettersWithValue) {
  if (!/^-[a-zA-Z]/.test(option)) return false;
  for (const char of option.slice(1)) {
    if (char === letter) return true;
    if (lettersWithValue.includes(char)) return false;
  }
  return false;
}

/** GIT_CONFIG_KEY_0=core.hooksPath, GIT_CONFIG_PARAMETERS="'core.hooksPath'=…". @param {string[]} environment */
const configuresHooksThroughEnvironment = (environment) =>
  environment.some((word) => /^GIT_CONFIG_\w*=.*core\.hookspath/i.test(word.replaceAll("'", "")));

/** @param {string[]} rest arguments de « git config » */
function changesHooksPath(rest) {
  const keyIndex = rest.findIndex((word) => word.toLowerCase() === "core.hookspath");
  if (keyIndex === -1) return false;
  if (rest.some((word) => ["--unset", "--unset-all", "unset"].includes(word))) return true;
  const value = rest[keyIndex + 1];
  return value !== undefined && value !== HOOKS_PATH;
}

/**
 * @param {string[]} rest arguments de « git push »
 * @param {BranchReader} currentBranch
 * @returns {Verdict | null}
 */
function evaluatePush(rest, currentBranch) {
  const { options, refspecs } = parsePush(rest);
  if (options.some(pushesEveryBranch)) return deny(MESSAGES.protectedPush);
  const targets = refspecs.length > 0 ? refspecs.map((spec) => destinationOf(spec, currentBranch)) : [currentBranch()];
  if (targets.some(isProtectedBranch)) return deny(MESSAGES.protectedPush);
  if (pushFlag(options, refspecs, { long: "--force", short: "f", prefix: "+" })) return deny(MESSAGES.forcePush);
  return pushFlag(options, refspecs, { long: "--delete", short: "d", prefix: ":" }) ? ask(MESSAGES.remoteDelete) : null;
}

/** « --all », « --mirror », « --branches » et leurs abréviations (« --mirr », « --al »). @param {string} option */
const pushesEveryBranch = (option) =>
  option.length >= 4 && ["--all", "--mirror", "--branches"].some((full) => full.startsWith(option.split("=")[0]));

/** @param {string[]} rest */
function parsePush(rest) {
  /** @type {string[]} */
  const options = [];
  /** @type {string[]} */
  const positionals = [];
  for (let index = 0; index < rest.length; index += 1) {
    const word = rest[index];
    if (PUSH_OPTIONS_WITH_VALUE.has(word)) index += 1;
    else if (isOption(word)) options.push(word);
    else if (!isRedirection(word)) positionals.push(word);
  }
  return { options, refspecs: positionals.slice(1) };
}

/**
 * Option exprimée en long (--force), en court (-f, -uf) ou par préfixe de refspec (+main).
 * @param {string[]} options
 * @param {string[]} refspecs
 * @param {{ long: string, short: string, prefix: string }} flag
 */
function pushFlag(options, refspecs, { long, short, prefix }) {
  return options.includes(long) || hasShortFlag(options, short) || refspecs.some((spec) => spec.startsWith(prefix));
}

/**
 * @param {string} refspec ex. « HEAD:main », « +1-x », « :main »
 * @param {BranchReader} currentBranch
 */
function destinationOf(refspec, currentBranch) {
  const spec = refspec.replace(/^\+/, "");
  const destination = spec.includes(":") ? spec.slice(spec.indexOf(":") + 1) : spec;
  const name = destination.replace(/^(refs\/)?heads\//, "");
  return name === "HEAD" ? currentBranch() : name;
}

/** @param {string[]} rest @returns {{ verdict: Verdict | null, switchedTo?: string }} */
function evaluateCheckout(rest) {
  const created = createdBranch(rest, ["-b", "-B", "--orphan"]);
  if (created !== undefined) return withSwitch(checkBranchName(created), created);
  const positionals = positionalsOf(rest);
  const overwritesFiles = rest.includes("--") || positionals.includes(".") || positionals.length > 1;
  if (overwritesFiles || forcesSwitch(rest)) return { verdict: ask(MESSAGES.destructive) };
  return { verdict: null, switchedTo: positionals.length === 1 ? positionals[0] : undefined };
}

/** @param {string[]} rest @returns {{ verdict: Verdict | null, switchedTo?: string }} */
function evaluateSwitch(rest) {
  const created = createdBranch(rest, ["-c", "-C", "--create", "--force-create", "--orphan"]);
  if (created !== undefined) return withSwitch(checkBranchName(created), created);
  if (forcesSwitch(rest)) return { verdict: ask(MESSAGES.destructive) };
  const target = positionalsOf(rest)[0];
  return { verdict: null, switchedTo: target === "-" ? undefined : target };
}

/** @param {string[]} rest */
const forcesSwitch = (rest) => rest.some((w) => ["-f", "--force", "--discard-changes"].includes(w));

/**
 * Branche créée par « -b nom », « -bnom » ou « --create=nom ».
 * @param {string[]} rest
 * @param {string[]} flags
 */
function createdBranch(rest, flags) {
  const separate = valueAfter(rest, flags);
  if (separate !== undefined) return separate;
  const glued = rest.find((w) => flags.some((flag) => w.length > flag.length && w.startsWith(flag.startsWith("--") ? `${flag}=` : flag)));
  if (glued === undefined) return undefined;
  const flag = /** @type {string} */ (flags.find((f) => glued.startsWith(f)));
  return glued.slice(flag.length).replace(/^=/, "");
}

/**
 * @param {Verdict | null} verdict
 * @param {string} branch
 */
function withSwitch(verdict, branch) {
  return { verdict, switchedTo: verdict?.decision === "deny" ? undefined : branch };
}

/** @param {string[]} rest @returns {Verdict | null} */
function evaluateBranch(rest) {
  const options = rest.filter(isOption);
  const positionals = positionalsOf(rest);
  if (options.includes("-D") || (options.includes("--delete") && options.includes("--force"))) {
    return ask(MESSAGES.destructive);
  }
  if (options.some((o) => BRANCH_RENAME_FLAGS.has(o))) return checkBranchName(positionals.at(-1));
  const listsOrDeletes = options.some((o) => BRANCH_NON_CREATING_FLAGS.some((f) => o === f || o.startsWith(`${f}=`)));
  return listsOrDeletes || positionals.length === 0 ? null : checkBranchName(positionals[0]);
}

/** @param {string | undefined} name @returns {Verdict | null} */
function checkBranchName(name) {
  if (name === undefined || isProtectedBranch(name) || parseBranchName(name)) return null;
  return deny(`Nom de branche « ${name} » non conforme. ${MESSAGES.branchName}`);
}

/** @param {string[]} rest arguments de « git restore » */
function discardsWorkingTree(rest) {
  const staged = rest.includes("--staged") || rest.includes("-S");
  const worktree = rest.includes("--worktree") || rest.includes("-W");
  return !staged || worktree;
}

/**
 * @param {string[]} words
 * @param {string[]} flags
 */
function valueAfter(words, flags) {
  const index = words.findIndex((w) => flags.includes(w));
  return index === -1 ? undefined : words[index + 1];
}

/** @param {string[]} args arguments après « gh » @returns {Verdict | null} */
function evaluateGh(args) {
  const command = ghCommand(args);
  if (command.startsWith("api ")) return writesThroughApi(args) ? ask(MESSAGES.apiWrite) : null;
  const rule = GH_RULES.get(command);
  return rule ? rule(args) : null;
}

/** « gh api -X DELETE … », « -f champ=… » (POST implicite), mutation GraphQL. @param {string[]} args */
function writesThroughApi(args) {
  const method = valueAfter(args, ["-X", "--method"]) ?? args.find((w) => /^(--method=|-X)./.test(w))?.replace(/^(--method=|-X)/, "");
  if (method !== undefined) return WRITE_METHODS.has(method.toUpperCase());
  if (args.includes("graphql")) return args.some((word) => /\bmutation\b/.test(word));
  return args.some((word) => /^(-f|-F|--field|--raw-field|--input)(=|$)/.test(word) || /^-[fF]./.test(word));
}

/** @type {Map<string, (args: string[]) => Verdict | null>} */
const GH_RULES = new Map([
  ["pr merge", (args) => (args.includes("--admin") ? deny(MESSAGES.mergeAdmin) : ask(MESSAGES.mergeAsk))],
  ["pr review", () => ask(MESSAGES.reviewAsk)],
  ["repo delete", () => deny(MESSAGES.repoDelete)],
  ["issue develop", (args) => checkBranchName(createdBranch(args, ["--name", "-n"]))],
]);

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** @param {string[]} args ex. ["-R", "o/r", "pr", "merge", "12"] → « pr merge » */
function ghCommand(args) {
  /** @type {string[]} */
  const positionals = [];
  for (let index = 0; index < args.length; index += 1) {
    if (args[index] === "-R" || args[index] === "--repo") index += 1;
    else if (!isOption(args[index])) positionals.push(args[index]);
  }
  return positionals.slice(0, 2).join(" ");
}

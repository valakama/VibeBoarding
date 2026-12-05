// @ts-check
// Adaptateur GitHub (via la CLI gh) : la seule porte d'entrée du harness vers les tickets et les PR.

import { CommandError, runCommand, runOrThrow } from "./process.mjs";
import { TAKEN_LABEL } from "./ticket.mjs";

const ISSUE_QUERY = `query($owner:String!,$repo:String!,$number:Int!){ repository(owner:$owner,name:$repo){ issue(number:$number){
  id number title state url body
  status{ name }
  assignedActors(first:20){ nodes{ ... on Actor{ login } } }
  labels(first:50){ nodes{ name } }
  linkedBranches(first:20){ nodes{ ref{ name } } }
  closedByPullRequestsReferences(first:20, includeClosedPrs:false){ nodes{ number author{ login } } }
  blockedBy(first:50){ nodes{ number title state } }
} } }`;

const STATUSES_QUERY = `query($owner:String!,$repo:String!){ repository(owner:$owner,name:$repo){ planningStatuses(first:50){ nodes{ id name } } } }`;

const SET_STATUS = `mutation($issue:ID!,$status:ID!){ setIssueStatus(input:{issueId:$issue,statusId:$status}){ issue{ id } } }`;

const NOT_AN_ISSUE = /Could not resolve to an Issue/i;

/**
 * @typedef {{ owner: string, name: string }} Repository
 * @typedef {{
 *   gh: (...args: string[]) => string,
 *   graphql: (query: string, variables: Record<string, string | number>) => any,
 *   tryGh: (...args: string[]) => import("./process.mjs").CommandResult,
 * }} Client
 */

/**
 * @param {{ cwd?: string, run?: import("./process.mjs").Runner }} [options]
 */
export function createGitHub({ cwd, run = runCommand } = {}) {
  const client = createClient(run, cwd);
  return {
    viewerLogin: () => client.gh("api", "user", "--jq", ".login").trim(),
    repository: () => repository(client),
    /** @param {Repository} repo @param {number} number */
    getIssue: (repo, number) => getIssue(client, repo, number),
    /** Tickets ouverts étiquetés « en cours ». */
    ticketsInProgress: () => ticketsInProgress(client),
    /** Statuts natifs des tickets du dépôt (Backlog, Todo, In progress…). @param {Repository} repo */
    issueStatuses: (repo) => issueStatuses(client, repo),
    /** @param {string} issueId identifiant GraphQL du ticket @param {string} statusId */
    setIssueStatus: (issueId, statusId) => void client.graphql(SET_STATUS, { issue: issueId, status: statusId }),
    /** S'assigne le ticket et pose « en cours » en une seule commande. @param {number} number */
    claim: (number) => void client.gh("issue", "edit", String(number), "--add-assignee", "@me", "--add-label", TAKEN_LABEL),
    /** @param {number} number */
    unassignSelf: (number) => void client.gh("issue", "edit", String(number), "--remove-assignee", "@me"),
    /** @returns {string[]} */
    labelNames: () => JSON.parse(client.gh("label", "list", "--limit", "200", "--json", "name")).map((/** @type {any} */ l) => l.name),
    /** Crée la branche distante liée au ticket (« Development » sur GitHub). @param {number} number @param {{ branch: string, base: string }} options */
    createLinkedBranch: (number, { branch, base }) =>
      void client.gh("issue", "develop", String(number), "--name", branch, "--base", base),
    /** @returns {{ number: number, title: string }[]} */
    myOpenIssues: () => JSON.parse(client.gh("issue", "list", "--assignee", "@me", "--state", "open", "--json", "number,title")),
    /** @param {string} branch */
    findPullRequest: (branch) => findPullRequest(client, branch),
    /** @param {PullRequestDraft} pr */
    createPullRequest: (pr) => createPullRequest(client, pr),
    authStatus: () => authStatus(client),
  };
}

/**
 * @param {import("./process.mjs").Runner} run
 * @param {string | undefined} cwd
 * @returns {Client}
 */
function createClient(run, cwd) {
  /** @param {string[]} args */
  const gh = (...args) => runOrThrow(run, "gh", args, { cwd });
  return {
    gh,
    tryGh: (...args) => run("gh", args, { cwd }),
    graphql: (query, variables) => {
      const args = ["api", "graphql", "-f", `query=${query.replace(/\s+/g, " ")}`];
      for (const [name, value] of Object.entries(variables)) {
        args.push(typeof value === "number" ? "-F" : "-f", `${name}=${value}`);
      }
      return JSON.parse(gh(...args)).data;
    },
  };
}

/**
 * @param {Client} client
 * @returns {Repository}
 */
function repository(client) {
  const repo = JSON.parse(client.gh("repo", "view", "--json", "owner,name"));
  return { owner: repo.owner.login, name: repo.name };
}

/**
 * @param {Client} client
 * @param {Repository} repo
 * @param {number} number
 */
function getIssue(client, repo, number) {
  const issue = queryIssue(client, repo, number);
  return {
    id: /** @type {string} */ (issue.id),
    number: /** @type {number} */ (issue.number),
    title: /** @type {string} */ (issue.title),
    state: /** @type {string} */ (issue.state),
    url: /** @type {string} */ (issue.url),
    body: /** @type {string} */ (issue.body ?? ""),
    status: /** @type {string | null} */ (issue.status?.name ?? null),
    assignees: logins(issue.assignedActors.nodes),
    labels: issue.labels.nodes.map((/** @type {any} */ n) => n.name),
    linkedBranches: issue.linkedBranches.nodes.map((/** @type {any} */ n) => n.ref?.name).filter(Boolean),
    openPullRequests: issue.closedByPullRequestsReferences.nodes.map((/** @type {any} */ n) => ({
      number: n.number,
      author: n.author?.login ?? "inconnu",
    })),
    blockedBy: issue.blockedBy.nodes.map((/** @type {any} */ n) => ({ number: n.number, title: n.title, state: n.state })),
  };
}

/**
 * @param {Client} client
 * @param {Repository} repo
 * @param {number} number
 */
function queryIssue(client, repo, number) {
  try {
    const issue = client.graphql(ISSUE_QUERY, { owner: repo.owner, repo: repo.name, number }).repository.issue;
    if (issue) return issue;
  } catch (error) {
    if (!(error instanceof CommandError && NOT_AN_ISSUE.test(error.message))) throw error;
  }
  throw new Error(`#${number} n'est pas un ticket de ${repo.owner}/${repo.name} (c'est une PR, ou il n'existe pas).`);
}

/** @param {any[]} nodes */
const logins = (nodes) => nodes.map((node) => node.login).filter(Boolean);

/**
 * @param {Client} client
 * @returns {{ number: number, title: string, body: string, assignees: string[] }[]}
 */
function ticketsInProgress(client) {
  const output = client.gh("issue", "list", "--label", TAKEN_LABEL, "--state", "open", "--limit", "100", "--json", "number,title,body,assignees");
  return JSON.parse(output).map((/** @type {any} */ issue) => ({
    number: issue.number,
    title: issue.title,
    body: issue.body ?? "",
    assignees: logins(issue.assignees),
  }));
}

/**
 * @param {Client} client
 * @param {Repository} repo
 * @returns {{ id: string, name: string }[]}
 */
function issueStatuses(client, repo) {
  return client.graphql(STATUSES_QUERY, { owner: repo.owner, repo: repo.name }).repository.planningStatuses?.nodes ?? [];
}

/**
 * @param {Client} client
 * @param {string} branch
 * @returns {{ number: number, url: string, state: string } | null}
 */
function findPullRequest(client, branch) {
  const result = client.tryGh("pr", "view", branch, "--json", "number,url,state,isDraft");
  return result.status === 0 ? JSON.parse(result.stdout) : null;
}

/**
 * @typedef {{ base: string, head: string, title: string, bodyFile: string, draft: boolean, reviewers: string[] }} PullRequestDraft
 * @param {Client} client
 * @param {PullRequestDraft} pr
 * @returns {string} URL de la PR
 */
function createPullRequest(client, { base, head, title, bodyFile, draft, reviewers }) {
  const args = ["pr", "create", "--base", base, "--head", head, "--title", title, "--body-file", bodyFile, "--assignee", "@me"];
  if (draft) args.push("--draft");
  for (const reviewer of reviewers) args.push("--reviewer", reviewer);
  return client.gh(...args).trim().split(/\s+/).pop() ?? "";
}

/**
 * @param {Client} client
 * @returns {{ status: number, output: string }}
 */
function authStatus(client) {
  const result = client.tryGh("auth", "status");
  return { status: result.status, output: `${result.stdout}\n${result.stderr}` };
}

/** @typedef {ReturnType<typeof createGitHub>} GitHub */

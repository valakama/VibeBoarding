import { describe, expect, it } from "vitest";
import { createGitHub } from "./github.mjs";

const repo = { owner: "valakama", name: "VibeBoarding" };

/**
 * Exécuteur simulé : répond selon la sous-commande gh et garde la trace des appels.
 * @param {(args: string[]) => { status?: number, stdout?: string, stderr?: string }} respond
 */
function fakeGh(respond) {
  const calls = [];
  const run = (command, args) => {
    calls.push([command, ...args]);
    return { status: 0, stdout: "", stderr: "", ...respond(args) };
  };
  return { github: createGitHub({ run, cwd: "C:/repo" }), calls };
}

const graphqlReply = (data) => ({ stdout: JSON.stringify({ data }) });

const RAW_ISSUE = {
  id: "I_17",
  number: 17,
  title: "Accueil",
  state: "OPEN",
  url: "https://github.com/valakama/VibeBoarding/issues/17",
  body: null,
  status: null,
  assignedActors: { nodes: [{ login: "Bontar0" }, {}] },
  labels: { nodes: [{ name: "P0" }, { name: "en cours" }] },
  linkedBranches: { nodes: [{ ref: { name: "17-accueil" } }, { ref: null }] },
  closedByPullRequestsReferences: { nodes: [{ number: 40, author: { login: "Arnaud158" } }, { number: 41, author: null }] },
  blockedBy: { nodes: [{ number: 8, title: "Structure", state: "OPEN" }] },
};

describe("createGitHub — tickets", () => {
  it("normalise le ticket lu en GraphQL", () => {
    const { github, calls } = fakeGh(() => graphqlReply({ repository: { issue: RAW_ISSUE } }));
    expect(github.getIssue(repo, 17)).toEqual({
      id: "I_17",
      number: 17,
      title: "Accueil",
      state: "OPEN",
      url: "https://github.com/valakama/VibeBoarding/issues/17",
      body: "",
      status: null,
      assignees: ["Bontar0"],
      labels: ["P0", "en cours"],
      linkedBranches: ["17-accueil"],
      openPullRequests: [
        { number: 40, author: "Arnaud158" },
        { number: 41, author: "inconnu" },
      ],
      blockedBy: [{ number: 8, title: "Structure", state: "OPEN" }],
    });
    const args = calls[0];
    expect(args.slice(0, 4)).toEqual(["gh", "api", "graphql", "-f"]);
    expect(args[4]).not.toMatch(/\n/);
    expect(args.slice(5)).toEqual(["-f", "owner=valakama", "-f", "repo=VibeBoarding", "-F", "number=17"]);
  });

  it("lit le statut natif quand il existe", () => {
    const { github } = fakeGh(() => graphqlReply({ repository: { issue: { ...RAW_ISSUE, status: { name: "Todo" }, body: "x" } } }));
    expect(github.getIssue(repo, 17)).toMatchObject({ status: "Todo", body: "x" });
  });

  it("explique qu'un numéro de PR n'est pas un ticket", () => {
    const { github } = fakeGh(() => ({ status: 1, stderr: "GraphQL: Could not resolve to an Issue with the number of 1." }));
    expect(() => github.getIssue(repo, 1)).toThrow("#1 n'est pas un ticket de valakama/VibeBoarding (c'est une PR, ou il n'existe pas).");
    const empty = fakeGh(() => graphqlReply({ repository: { issue: null } }));
    expect(() => empty.github.getIssue(repo, 99)).toThrow(/#99 n'est pas un ticket/);
  });

  it("laisse remonter les autres erreurs de gh", () => {
    const { github } = fakeGh(() => ({ status: 4, stderr: "HTTP 401: Bad credentials" }));
    expect(() => github.getIssue(repo, 17)).toThrow(/Bad credentials/);
  });

  it("liste les tickets en cours avec leurs assignés", () => {
    const issues = [{ number: 6, title: "Outillage", body: null, assignees: [{ login: "Bontar0" }] }];
    const { github, calls } = fakeGh(() => ({ stdout: JSON.stringify(issues) }));
    expect(github.ticketsInProgress()).toEqual([{ number: 6, title: "Outillage", body: "", assignees: ["Bontar0"] }]);
    expect(calls[0]).toEqual(["gh", "issue", "list", "--label", "en cours", "--state", "open", "--limit", "100", "--json", "number,title,body,assignees"]);
  });

  it("lit les statuts natifs du dépôt, ou aucun", () => {
    const statuses = [{ id: "IS_1", name: "In progress" }];
    expect(fakeGh(() => graphqlReply({ repository: { planningStatuses: { nodes: statuses } } })).github.issueStatuses(repo)).toEqual(statuses);
    expect(fakeGh(() => graphqlReply({ repository: { planningStatuses: null } })).github.issueStatuses(repo)).toEqual([]);
  });

  it("pose un statut natif par mutation GraphQL", () => {
    const { github, calls } = fakeGh(() => graphqlReply({ setIssueStatus: { issue: { id: "I_17" } } }));
    github.setIssueStatus("I_17", "IS_1");
    expect(calls[0][4]).toMatch(/^query=mutation/);
    expect(calls[0].slice(5)).toEqual(["-f", "issue=I_17", "-f", "status=IS_1"]);
  });
});

describe("createGitHub — commandes gh", () => {
  const ok = (stdout = "") => fakeGh(() => ({ stdout }));

  it("s'assigne avec l'étiquette « en cours » en une commande, et se retire", () => {
    const { github, calls } = ok();
    github.claim(17);
    github.unassignSelf(17);
    expect(calls).toEqual([
      ["gh", "issue", "edit", "17", "--add-assignee", "@me", "--add-label", "en cours"],
      ["gh", "issue", "edit", "17", "--remove-assignee", "@me"],
    ]);
  });

  it("crée la branche liée au ticket depuis la base", () => {
    const { github, calls } = ok();
    github.createLinkedBranch(17, { branch: "17-accueil", base: "main" });
    expect(calls[0]).toEqual(["gh", "issue", "develop", "17", "--name", "17-accueil", "--base", "main"]);
  });

  it("lit l'utilisateur, le dépôt, les étiquettes et mes tickets", () => {
    expect(ok("NdHounaoui\n").github.viewerLogin()).toBe("NdHounaoui");
    expect(ok('{"owner":{"login":"valakama"},"name":"VibeBoarding"}').github.repository()).toEqual(repo);
    expect(ok('[{"name":"P0"},{"name":"en cours"}]').github.labelNames()).toEqual(["P0", "en cours"]);
    expect(ok('[{"number":3,"title":"x"}]').github.myOpenIssues()).toEqual([{ number: 3, title: "x" }]);
  });

  it("trouve la PR d'une branche, ou rien", () => {
    expect(ok('{"number":42,"url":"u","state":"OPEN"}').github.findPullRequest("17-accueil")).toEqual({ number: 42, url: "u", state: "OPEN" });
    expect(fakeGh(() => ({ status: 1, stderr: "no pull requests found" })).github.findPullRequest("17-accueil")).toBeNull();
  });

  it("crée une PR assignée, brouillon et avec relecteurs, et renvoie son URL", () => {
    const { github, calls } = ok("Creating pull request\nhttps://github.com/valakama/VibeBoarding/pull/42\n");
    const url = github.createPullRequest({ base: "main", head: "17-a", title: "T", bodyFile: "b.md", draft: true, reviewers: ["a", "b"] });
    expect(url).toBe("https://github.com/valakama/VibeBoarding/pull/42");
    expect(calls[0]).toEqual([
      "gh", "pr", "create", "--base", "main", "--head", "17-a", "--title", "T", "--body-file", "b.md", "--assignee", "@me",
      "--draft", "--reviewer", "a", "--reviewer", "b",
    ]);
  });

  it("rapporte l'état de connexion sans lever d'erreur", () => {
    const { github } = fakeGh(() => ({ status: 1, stdout: "", stderr: "not logged in" }));
    expect(github.authStatus()).toEqual({ status: 1, output: "\nnot logged in" });
  });
});

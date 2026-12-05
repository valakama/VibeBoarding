import { describe, expect, it, vi } from "vitest";
import { moveIssueTo } from "./status-update.mjs";

const repo = { owner: "valakama", name: "VibeBoarding" };
const issue = { id: "I_1", status: "Todo" };
const STATUSES = [
  { id: "IS_todo", name: "Todo" },
  { id: "IS_progress", name: "In progress" },
  { id: "IS_review", name: "In review" },
];

/** @param {Partial<import("./status-update.mjs").StatusGitHub>} overrides */
const fakeGitHub = (overrides = {}) => ({ issueStatuses: vi.fn(() => STATUSES), setIssueStatus: vi.fn(), ...overrides });

describe("moveIssueTo", () => {
  it("pose le statut natif In progress", () => {
    const github = fakeGitHub();
    expect(moveIssueTo("inProgress", { github, repo, issue })).toEqual({ ok: true, detail: "Todo → In progress" });
    expect(github.issueStatuses).toHaveBeenCalledWith(repo);
    expect(github.setIssueStatus).toHaveBeenCalledWith("I_1", "IS_progress");
  });

  it("pose le statut natif In review et décrit un ticket sans statut", () => {
    const github = fakeGitHub();
    expect(moveIssueTo("inReview", { github, repo, issue: { id: "I_1", status: null } }).detail).toBe("sans statut → In review");
    expect(github.setIssueStatus).toHaveBeenCalledWith("I_1", "IS_review");
  });

  it("signale l'absence du statut sur le dépôt sans rien modifier", () => {
    const github = fakeGitHub({ issueStatuses: vi.fn(() => []) });
    expect(moveIssueTo("inProgress", { github, repo, issue })).toEqual({
      ok: false,
      detail: "le dépôt n'a pas de statut « In progress »",
    });
    expect(github.setIssueStatus).not.toHaveBeenCalled();
  });

  it("ne lève pas d'erreur quand GitHub refuse (fonctionnalité en préversion)", () => {
    const github = fakeGitHub({
      setIssueStatus: vi.fn(() => {
        throw new Error("GraphQL: Resource not accessible");
      }),
    });
    expect(moveIssueTo("inProgress", { github, repo, issue })).toEqual({ ok: false, detail: "GraphQL: Resource not accessible" });
  });

  it("rapporte aussi une erreur qui n'est pas une Error", () => {
    const github = fakeGitHub({
      issueStatuses: vi.fn(() => {
        throw "hors ligne";
      }),
    });
    expect(moveIssueTo("inReview", { github, repo, issue }).detail).toBe("hors ligne");
  });
});

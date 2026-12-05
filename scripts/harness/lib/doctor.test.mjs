import { describe, expect, it, vi } from "vitest";
import { doctor } from "./doctor.mjs";

const GOOD_AUTH = "github.com\n  ✓ Logged in to github.com account dev\n  - Token scopes: 'gist', 'project', 'read:org', 'repo', 'workflow'";

const STATUSES = [{ id: "IS_1", name: "In progress" }, { id: "IS_2", name: "In review" }];

function setup({ nodeVersion = "26.1.0", auth = { status: 0, output: GOOD_AUTH }, git: gitOverrides = {}, github: githubOverrides = {}, hasNodeModules = true, argv = [] } = {}) {
  const git = {
    config: (key) => ({ "user.name": "Dev", "user.email": "dev@example.com" })[key] ?? "",
    hooksPath: () => ".githooks",
    setHooksPath: vi.fn(),
    currentBranch: () => "12-sso",
    ...gitOverrides,
  };
  const github = {
    authStatus: () => (auth instanceof Error ? (() => { throw auth; })() : auth),
    labelNames: () => ["P0", "en cours"],
    repository: () => ({ owner: "valakama", name: "VibeBoarding" }),
    issueStatuses: () => STATUSES,
    ...githubOverrides,
  };
  const lines = [];
  const code = doctor({ argv, git, github, nodeVersion, hasNodeModules, log: (line) => lines.push(line) });
  return { code, text: lines.join("\n"), git };
}

describe("doctor", () => {
  it("valide un poste correctement configuré", () => {
    const { code, text } = setup();
    expect(code).toBe(0);
    expect(text).toMatch(/Poste prêt/);
  });

  it("échoue quand les hooks Git ne sont pas activés et propose --fix", () => {
    const { code, text } = setup({ git: { hooksPath: () => "" } });
    expect(code).toBe(1);
    expect(text).toMatch(/--fix/);
  });

  it("active les hooks Git avec --fix", () => {
    const { code, git } = setup({ argv: ["--fix"], git: { hooksPath: () => "" } });
    expect(git.setHooksPath).toHaveBeenCalledWith(".githooks");
    expect(code).toBe(0);
  });

  it("échoue sans identité git", () => {
    const { code, text } = setup({ git: { config: () => "" } });
    expect(code).toBe(1);
    expect(text).toMatch(/user\.email/);
  });

  it("échoue avec une version de Node trop ancienne et avertit si elle diffère de la CI", () => {
    expect(setup({ nodeVersion: "20.11.0" }).code).toBe(1);
    const recent = setup({ nodeVersion: "24.14.0" });
    expect(recent.code).toBe(0);
    expect(recent.text).toMatch(/Node 26/);
  });

  it("échoue quand gh n'est pas connecté ou absent", () => {
    expect(setup({ auth: { status: 1, output: "You are not logged in" } }).text).toMatch(/gh auth login/);
    const missing = setup({ auth: Object.assign(new Error("spawn gh ENOENT"), { code: "ENOENT" }) });
    expect(missing.code).toBe(1);
    expect(missing.text).toMatch(/cli\.github\.com/);
  });

  it("confirme l'étiquette « en cours » et les statuts natifs", () => {
    const { text } = setup();
    expect(text).toMatch(/Étiquette « en cours » présente/);
    expect(text).toMatch(/Statuts natifs des tickets disponibles/);
  });

  it.each([
    [{ labelNames: () => [] }, /« en cours » absente/],
    [{ labelNames: () => { throw new Error("403"); } }, /Étiquettes du dépôt illisibles/],
    [{ issueStatuses: () => [] }, /Statuts natifs des tickets indisponibles/],
    [{ issueStatuses: () => [{ id: "IS_1", name: "In progress" }] }, /Statut natif absent : In review/],
    [{ issueStatuses: () => { throw new Error("preview"); } }, /Statuts natifs des tickets illisibles/],
  ])("avertit sans échouer quand GitHub ne suit pas (%#)", (github, message) => {
    const { code, text } = setup({ github });
    expect(code).toBe(0);
    expect(text).toMatch(message);
  });

  it("avertit quand les dépendances ne sont pas installées", () => {
    expect(setup({ hasNodeModules: false }).text).toMatch(/pnpm install/);
  });
});

import { describe, expect, it, vi } from "vitest";
import { preCommit, prePush } from "./git-hooks.mjs";

const silentLog = () => ({ error: vi.fn(), warn: vi.fn(), info: vi.fn() });

describe("preCommit", () => {
  const setup = (overrides = {}) => ({
    currentBranch: () => "12-connexion-sso",
    stagedFiles: () => ["src/a.ts", "README.md", "scripts/harness/lib/b.mjs"],
    runEslint: vi.fn(() => 0),
    runRelatedTests: vi.fn(() => 0),
    log: silentLog(),
    ...overrides,
  });

  it("refuse un commit sur main en renvoyant vers la prise de ticket", () => {
    const deps = setup({ currentBranch: () => "main" });
    expect(preCommit(deps)).toBe(1);
    expect(deps.log.error).toHaveBeenCalledWith(expect.stringMatching(/take-ticket/));
    expect(deps.runEslint).not.toHaveBeenCalled();
  });

  it("lint puis teste uniquement les fichiers de code indexés", () => {
    const deps = setup();
    expect(preCommit(deps)).toBe(0);
    expect(deps.runEslint).toHaveBeenCalledWith(["src/a.ts", "scripts/harness/lib/b.mjs"]);
    expect(deps.runRelatedTests).toHaveBeenCalledWith(["src/a.ts", "scripts/harness/lib/b.mjs"]);
  });

  it("échoue sans lancer les tests quand le lint échoue", () => {
    const deps = setup({ runEslint: vi.fn(() => 1) });
    expect(preCommit(deps)).toBe(1);
    expect(deps.runRelatedTests).not.toHaveBeenCalled();
  });

  it("échoue quand les tests liés échouent", () => {
    expect(preCommit(setup({ runRelatedTests: vi.fn(() => 1) }))).toBe(1);
  });

  it("ne lance rien quand aucun fichier de code n'est indexé", () => {
    const deps = setup({ stagedFiles: () => ["README.md"] });
    expect(preCommit(deps)).toBe(0);
    expect(deps.runEslint).not.toHaveBeenCalled();
  });

  it("avertit sans bloquer sur une branche hors convention", () => {
    const deps = setup({ currentBranch: () => "feat/12-truc" });
    expect(preCommit(deps)).toBe(0);
    expect(deps.log.warn).toHaveBeenCalledWith(expect.stringMatching(/hors convention <numéro>-<slug>/));
  });

  it("n'avertit pas pendant un rebase (tête détachée)", () => {
    const deps = setup({ currentBranch: () => "HEAD" });
    expect(preCommit(deps)).toBe(0);
    expect(deps.log.warn).not.toHaveBeenCalled();
  });
});

describe("prePush", () => {
  const line = (remoteRef) => `refs/heads/x abc123 ${remoteRef} def456`;

  it("autorise le push d'une branche de travail", () => {
    expect(prePush({ refs: [line("refs/heads/12-sso")], log: silentLog() })).toBe(0);
  });

  it.each(["refs/heads/main", "refs/heads/master"])("refuse un push vers %s", (ref) => {
    const log = silentLog();
    expect(prePush({ refs: ["", line(ref)], log })).toBe(1);
    expect(log.error).toHaveBeenCalledWith(expect.stringMatching(/open-pr/));
  });
});

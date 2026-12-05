import { describe, expect, it, vi } from "vitest";
import { guardBash, guardEdit, sessionStart, stopTdd } from "./claude-hooks.mjs";

describe("guardBash", () => {
  const context = { getCurrentBranch: () => "12-sso" };

  it("laisse passer une commande sans risque sans rien répondre", () => {
    expect(guardBash({ tool_input: { command: "pnpm test" } }, context)).toBeNull();
  });

  it("refuse une commande interdite avec la raison destinée à l'agent", () => {
    const output = guardBash({ tool_input: { command: "git push --force" } }, context);
    expect(output.hookSpecificOutput).toMatchObject({ hookEventName: "PreToolUse", permissionDecision: "deny" });
    expect(output.hookSpecificOutput.permissionDecisionReason).toMatch(/force-with-lease/);
  });

  it("demande confirmation pour une commande destructrice", () => {
    const output = guardBash({ tool_input: { command: "gh pr merge 3" } }, context);
    expect(output.hookSpecificOutput.permissionDecision).toBe("ask");
  });

  it("ignore une entrée sans commande", () => {
    expect(guardBash({ tool_input: {} }, context)).toBeNull();
  });
});

describe("guardEdit", () => {
  const repo = {
    toplevel: () => "C:/dev/VibeBoarding",
    currentBranch: () => "main",
    isIgnored: () => false,
  };
  const input = (filePath) => ({ cwd: "C:/dev/VibeBoarding", tool_input: { file_path: filePath } });

  it("refuse de modifier un fichier du dépôt quand la branche courante est main", () => {
    const output = guardEdit(input("C:/dev/VibeBoarding/src/app/page.tsx"), repo);
    expect(output.hookSpecificOutput.permissionDecision).toBe("deny");
    expect(output.hookSpecificOutput.permissionDecisionReason).toMatch(/take-ticket/);
  });

  it("autorise la modification sur une branche de ticket", () => {
    expect(guardEdit(input("C:/dev/VibeBoarding/src/app/page.tsx"), { ...repo, currentBranch: () => "1-x" })).toBeNull();
  });

  it("autorise les fichiers ignorés par git (réglages locaux, .env…)", () => {
    expect(guardEdit(input("C:/dev/VibeBoarding/.claude/settings.local.json"), { ...repo, isIgnored: () => true })).toBeNull();
  });

  it("autorise les fichiers hors du dépôt", () => {
    expect(guardEdit(input("C:/Users/nassi/notes.md"), repo)).toBeNull();
  });

  it("autorise tout quand le dossier courant n'est pas un dépôt git", () => {
    expect(guardEdit(input("C:/tmp/x.md"), { ...repo, toplevel: () => null })).toBeNull();
  });

  it("juge le fichier d'après son propre dépôt (worktree sur une branche de ticket)", () => {
    const worktrees = {
      toplevel: (dir) => (dir.startsWith("C:/dev/vb-17") ? "C:/dev/vb-17" : "C:/dev/VibeBoarding"),
      currentBranch: (toplevel) => (toplevel === "C:/dev/vb-17" ? "17-accueil" : "main"),
      isIgnored: () => false,
    };
    expect(guardEdit(input("C:/dev/vb-17/src/features/accueil/A.tsx"), worktrees)).toBeNull();
    expect(guardEdit(input("C:/dev/VibeBoarding/src/app/page.tsx"), worktrees)).not.toBeNull();
  });

  it("se rabat sur le dépôt de la session pour un dossier qui n'existe pas encore", () => {
    const repoFromCwd = { ...repo, toplevel: (dir) => (dir === "C:/dev/VibeBoarding" ? "C:/dev/VibeBoarding" : null) };
    expect(guardEdit(input("C:/dev/VibeBoarding/src/nouveau/dossier/a.ts"), repoFromCwd)).not.toBeNull();
  });

  it("lit aussi le chemin d'un notebook", () => {
    const output = guardEdit({ cwd: "C:/dev/VibeBoarding", tool_input: { notebook_path: "C:/dev/VibeBoarding/a.ipynb" } }, repo);
    expect(output.hookSpecificOutput.permissionDecision).toBe("deny");
  });
});

describe("sessionStart", () => {
  const git = (overrides = {}) => ({
    currentBranch: () => "12-connexion-sso",
    hooksPath: () => ".githooks",
    setHooksPath: vi.fn(),
    ...overrides,
  });

  it("rappelle le ticket en cours déduit de la branche", () => {
    const context = sessionStart({}, { git: git(), hasGitHooksDir: true });
    expect(context).toMatch(/#12/);
    expect(context).toMatch(/TDD/);
  });

  it("alerte quand la session démarre sur main", () => {
    expect(sessionStart({}, { git: git({ currentBranch: () => "main" }), hasGitHooksDir: true })).toMatch(
      /Tu es sur main/,
    );
  });

  it("signale une branche hors convention", () => {
    expect(sessionStart({}, { git: git({ currentBranch: () => "landing-page" }), hasGitHooksDir: true })).toMatch(
      /hors convention/,
    );
  });

  it("active les hooks Git quand ils ne le sont pas encore", () => {
    const repo = git({ hooksPath: () => "" });
    const context = sessionStart({}, { git: repo, hasGitHooksDir: true });
    expect(repo.setHooksPath).toHaveBeenCalledWith(".githooks");
    expect(context).toMatch(/hooks Git activés/i);
  });

  it("n'active pas les hooks Git quand le dossier .githooks est absent", () => {
    const repo = git({ hooksPath: () => "" });
    sessionStart({}, { git: repo, hasGitHooksDir: false });
    expect(repo.setHooksPath).not.toHaveBeenCalled();
  });
});

describe("stopTdd", () => {
  const deps = (changedFiles, state = { value: null }) => ({
    changedFiles: () => changedFiles,
    readState: () => state.value,
    writeState: (value) => {
      state.value = value;
    },
  });

  it("relance l'agent quand du code de production a changé sans aucun test", () => {
    const output = stopTdd({ session_id: "s1" }, deps(["src/modules/a/domain/x.ts"]));
    expect(output).toMatchObject({ decision: "block" });
    expect(output.reason).toMatch(/TDD/);
    expect(output.reason).toMatch(/src\/modules\/a\/domain\/x\.ts/);
  });

  it("ne relance qu'une fois par session, même si d'autres fichiers changent", () => {
    const state = { value: null };
    expect(stopTdd({ session_id: "s1" }, deps(["src/a.ts"], state))).not.toBeNull();
    expect(stopTdd({ session_id: "s1" }, deps(["src/a.ts", "src/b.ts"], state))).toBeNull();
    expect(stopTdd({ session_id: "s2" }, deps(["src/a.ts"], state))).not.toBeNull();
  });

  it("compte un test e2e Playwright comme un test", () => {
    expect(stopTdd({ session_id: "s1" }, deps(["src/features/accueil/A.tsx", "e2e/accueil.spec.ts"]))).toBeNull();
  });

  it("laisse finir quand des tests accompagnent le code", () => {
    expect(stopTdd({ session_id: "s1" }, deps(["src/a.ts", "src/a.test.ts"]))).toBeNull();
  });

  it("laisse finir quand la relance est déjà active", () => {
    expect(stopTdd({ session_id: "s1", stop_hook_active: true }, deps(["src/a.ts"]))).toBeNull();
  });

  it("laisse finir quand rien de testable n'a changé", () => {
    expect(stopTdd({ session_id: "s1" }, deps(["README.md"]))).toBeNull();
  });
});

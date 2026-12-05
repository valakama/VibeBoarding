import { describe, expect, it, vi } from "vitest";
import { createGit } from "./git.mjs";

/**
 * @param {Record<string, { status?: number, stdout?: string }>} replies réponse par commande « git <args> »
 */
function fakeGit(replies = {}) {
  const calls = [];
  const run = (command, args) => {
    const key = args.join(" ");
    calls.push(key);
    return { status: 0, stdout: "", stderr: "", ...(replies[key] ?? {}) };
  };
  const attached = vi.fn(() => 0);
  return { git: createGit({ cwd: "C:/repo", run, attached }), calls, attached };
}

describe("createGit — lecture", () => {
  it("donne la racine du dépôt, ou null hors d'un dépôt", () => {
    expect(fakeGit({ "rev-parse --show-toplevel": { stdout: "C:/repo\n" } }).git.toplevel()).toBe("C:/repo");
    expect(fakeGit({ "rev-parse --show-toplevel": { status: 128 } }).git.toplevel()).toBeNull();
  });

  it("donne la branche courante, ou HEAD pendant un rebase", () => {
    expect(fakeGit({ "branch --show-current": { stdout: "17-accueil\n" } }).git.currentBranch()).toBe("17-accueil");
    expect(fakeGit().git.currentBranch()).toBe("HEAD");
  });

  it("dit si la copie de travail est propre", () => {
    expect(fakeGit().git.isClean()).toBe(true);
    expect(fakeGit({ "status --porcelain": { stdout: " M a.ts\n" } }).git.isClean()).toBe(false);
  });

  it("liste les fichiers indexés et non commités (séparés par NUL)", () => {
    const { git } = fakeGit({
      "diff --cached --name-only --diff-filter=ACMR -z": { stdout: "a.ts\0dossier/b c.ts\0" },
      "status --porcelain=v1 -z --untracked-files=all": { stdout: " M a.ts\0?? nouveau.ts\0" },
    });
    expect(git.stagedFiles()).toEqual(["a.ts", "dossier/b c.ts"]);
    expect(git.uncommittedFiles()).toEqual(["a.ts", "nouveau.ts"]);
  });

  it("liste les fichiers modifiés depuis la base commune, ou rien sans base", () => {
    const { git, calls } = fakeGit({
      "merge-base origin/main HEAD": { stdout: "abc\n" },
      "diff --name-only --no-renames -z abc HEAD": { stdout: "src/a.ts\0" },
    });
    expect(git.filesChangedSince("origin/main")).toEqual(["src/a.ts"]);
    expect(calls).toContain("diff --name-only --no-renames -z abc HEAD");
    expect(fakeGit({ "merge-base origin/main HEAD": { status: 1 } }).git.filesChangedSince("origin/main")).toEqual([]);
  });

  it("lit la configuration, les hooks, les chemins internes et les compteurs de commits", () => {
    const { git } = fakeGit({
      "config --get core.hooksPath": { stdout: ".githooks\n" },
      "config --get user.name": { stdout: "Dev\n" },
      "rev-parse --git-path harness-tdd-nudge": { stdout: ".git/harness-tdd-nudge\n" },
      "rev-list --count HEAD..origin/main": { stdout: "2\n" },
      "rev-list --count origin/main..HEAD": { stdout: "5\n" },
    });
    expect(git.hooksPath()).toBe(".githooks");
    expect(git.config("user.name")).toBe("Dev");
    expect(git.gitPath("harness-tdd-nudge")).toBe(".git/harness-tdd-nudge");
    expect(git.behindCount("origin/main")).toBe(2);
    expect(git.aheadCount("origin/main")).toBe(5);
  });

  it("teste l'existence d'une branche locale et l'exclusion d'un fichier", () => {
    const { git } = fakeGit({ "show-ref --verify --quiet refs/heads/absente": { status: 1 }, "check-ignore -q -- .env": { status: 0 } });
    expect(git.localBranchExists("absente")).toBe(false);
    expect(git.localBranchExists("17-accueil")).toBe(true);
    expect(git.isIgnored(".env")).toBe(true);
  });
});

describe("createGit — écriture", () => {
  it("active les hooks, récupère et bascule de branche", () => {
    const { git, calls } = fakeGit();
    git.setHooksPath(".githooks");
    git.fetch("main");
    git.switchTo("17-accueil");
    git.switchTracking("18-agenda");
    expect(calls).toEqual(["config core.hooksPath .githooks", "fetch origin main", "switch 17-accueil", "switch --track origin/18-agenda"]);
  });

  it("pousse la branche courante en affichant la sortie des hooks", () => {
    const { git, attached } = fakeGit();
    expect(git.pushCurrentBranch()).toBe(0);
    expect(attached).toHaveBeenCalledWith("git", ["push", "-u", "origin", "HEAD"], { cwd: "C:/repo" });
  });

  it("lève une erreur lisible quand git échoue", () => {
    const { git } = fakeGit({ "switch 17-accueil": { status: 1, stderr: "" } });
    expect(() => git.switchTo("17-accueil")).toThrow(/« git switch 17-accueil » a échoué \(code 1\)/);
  });
});

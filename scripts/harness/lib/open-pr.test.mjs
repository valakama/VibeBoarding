import { describe, expect, it, vi } from "vitest";
import { openPr } from "./open-pr.mjs";

const config = { baseBranch: "main" };
const TEMPLATE = "Closes #\n\n## Résumé\n";
const ISSUE = {
  id: "I_17",
  number: 17,
  title: "Accueil onboardé : en-tête et missions",
  status: "In progress",
  body: "## Fichiers\n**Possède** : `src/features/accueil/**`, `src/app/(onboardee)/accueil/page.tsx`.",
};

function setup({ git: gitOverrides = {}, github: githubOverrides = {}, files = {} } = {}) {
  const github = {
    repository: () => ({ owner: "valakama", name: "VibeBoarding" }),
    getIssue: vi.fn(() => ISSUE),
    findPullRequest: vi.fn(() => null),
    createPullRequest: vi.fn(() => "https://github.com/valakama/VibeBoarding/pull/42"),
    issueStatuses: vi.fn(() => [{ id: "IS_review", name: "In review" }]),
    setIssueStatus: vi.fn(),
    ...githubOverrides,
  };
  const git = {
    currentBranch: () => "17-accueil-onboarde",
    isClean: () => true,
    fetch: vi.fn(),
    behindCount: () => 0,
    aheadCount: () => 3,
    filesChangedSince: vi.fn(() => ["src/features/accueil/AccueilHeader.tsx", "src/app/(onboardee)/accueil/page.tsx"]),
    pushCurrentBranch: vi.fn(() => 0),
    ...gitOverrides,
  };
  const written = [];
  const io = {
    readFile: (path) => {
      if (path in files) return files[path];
      throw new Error(`fichier absent : ${path}`);
    },
    readTemplate: () => TEMPLATE,
    writeTempFile: (content) => {
      written.push(content);
      return "C:/tmp/pr-body.md";
    },
  };
  const output = [];
  const log = { info: (m) => output.push(m), warn: (m) => output.push(m), error: (m) => output.push(m) };
  return { github, git, written, output, run: (argv) => openPr({ argv, github, git, io, log, config }) };
}

describe("openPr — ouverture", () => {
  it("pousse, ouvre la PR liée au ticket avec son titre et passe le ticket In review", () => {
    const { github, git, written, run, output } = setup();
    expect(run([])).toBe(0);
    expect(git.fetch).toHaveBeenCalledWith("main");
    expect(git.filesChangedSince).toHaveBeenCalledWith("origin/main");
    expect(git.pushCurrentBranch).toHaveBeenCalled();
    expect(github.createPullRequest).toHaveBeenCalledWith({
      base: "main",
      head: "17-accueil-onboarde",
      title: "Accueil onboardé : en-tête et missions",
      bodyFile: "C:/tmp/pr-body.md",
      draft: false,
      reviewers: [],
    });
    expect(written[0]).toBe("Closes #17\n\n## Résumé\n");
    expect(github.setIssueStatus).toHaveBeenCalledWith("I_17", "IS_review");
    expect(output.join("\n")).toMatch(/pull\/42[\s\S]*In progress → In review[\s\S]*quelqu'un d'autre/);
  });

  it("utilise le titre et la description fournis, en ajoutant le lien au ticket s'il manque", () => {
    const { github, written, run } = setup({ files: { "body.md": "## Résumé\nAjoute l'accueil." } });
    expect(run(["--title", "Ajoute l'accueil de l'onboardé", "--body-file", "body.md", "--reviewer", "Arnaud158"])).toBe(0);
    expect(github.createPullRequest).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Ajoute l'accueil de l'onboardé", reviewers: ["Arnaud158"] }),
    );
    expect(written[0]).toMatch(/^Closes #17\n\n## Résumé/);
  });

  it("signale les fichiers hors périmètre et les liste dans la description", () => {
    const { written, run, output } = setup({
      git: { filesChangedSince: () => ["src/features/accueil/A.tsx", "package.json", "src/lib/domain/retards.ts"] },
    });
    expect(run([])).toBe(0);
    expect(output.join("\n")).toMatch(/hors du périmètre.*package\.json, src\/lib\/domain\/retards\.ts/);
    expect(written[0]).toMatch(/## Fichiers hors périmètre du ticket[\s\S]*- `package\.json`\n- `src\/lib\/domain\/retards\.ts`$/);
    expect(written[0]).not.toMatch(/A\.tsx/);
  });

  it("ne contrôle pas le périmètre d'un ticket qui ne déclare aucun fichier", () => {
    const { written, run } = setup({
      github: { getIssue: () => ({ ...ISSUE, body: "" }) },
      git: { filesChangedSince: () => ["package.json"] },
    });
    expect(run([])).toBe(0);
    expect(written[0]).not.toMatch(/hors périmètre/);
  });

  it("garde le ticket In progress pour une PR brouillon", () => {
    const { github, run } = setup();
    expect(run(["--draft"])).toBe(0);
    expect(github.createPullRequest).toHaveBeenCalledWith(expect.objectContaining({ draft: true }));
    expect(github.setIssueStatus).not.toHaveBeenCalled();
  });

  it("avertit sans échouer quand le statut In review ne peut pas être posé", () => {
    const { run, output } = setup({ github: { issueStatuses: () => [] } });
    expect(run([])).toBe(0);
    expect(output.join("\n")).toMatch(/Statut natif non mis à jour/);
  });

  it("se contente de pousser quand une PR est déjà ouverte", () => {
    const { github, run, output } = setup({
      github: { findPullRequest: () => ({ number: 42, url: "https://x/pull/42", state: "OPEN" }) },
    });
    expect(run([])).toBe(0);
    expect(github.createPullRequest).not.toHaveBeenCalled();
    expect(output.join("\n")).toMatch(/déjà ouverte/);
  });

  it("passe le ticket In review quand la PR déjà ouverte n'est plus un brouillon", () => {
    const { github, run } = setup({
      github: { findPullRequest: () => ({ number: 42, url: "https://x/pull/42", state: "OPEN", isDraft: false }) },
    });
    expect(run([])).toBe(0);
    expect(github.setIssueStatus).toHaveBeenCalled();
  });

  it("refuse une option inconnue au lieu d'ouvrir une vraie PR", () => {
    const { github, run } = setup();
    expect(run(["--drafts"])).toBe(2);
    expect(github.createPullRequest).not.toHaveBeenCalled();
  });

  it("affiche l'aide", () => {
    const { run, output } = setup();
    expect(run(["--help"])).toBe(0);
    expect(output.join("\n")).toMatch(/open-pr\.mjs/);
  });
});

describe("openPr — refus", () => {
  it.each([
    [{ git: { currentBranch: () => "landing-page" } }, /hors convention <numéro>-<slug>/],
    [{ git: { isClean: () => false } }, /non commitées/],
    [{ git: { behindCount: () => 2 } }, /git rebase origin\/main/],
    [{ git: { aheadCount: () => 0 } }, /Aucun commit/],
    [{ git: { pushCurrentBranch: () => 1 } }, /Push refusé/],
  ])("refuse d'ouvrir la PR (%#)", (overrides, message) => {
    const { github, run, output } = setup(overrides);
    expect(run([])).toBe(1);
    expect(output.join("\n")).toMatch(message);
    expect(github.createPullRequest).not.toHaveBeenCalled();
  });

  it("refuse un titre provisoire avant de pousser", () => {
    const { git, run, output } = setup();
    expect(run(["--title", "WIP accueil"])).toBe(1);
    expect(git.pushCurrentBranch).not.toHaveBeenCalled();
    expect(output.join("\n")).toMatch(/--draft/);
  });
});

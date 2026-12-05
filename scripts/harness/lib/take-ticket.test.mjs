import { describe, expect, it, vi } from "vitest";
import { takeTicket } from "./take-ticket.mjs";

const config = { baseBranch: "main", wipLimit: 1 };
const BODY = `## Critères d'acceptation
- [ ] L'en-tête affiche le prénom.

## Tests
- Playwright : visite de /accueil.

## Fichiers
**Possède** : \`src/features/accueil/**\`.`;

function setup({ issue: issueOverrides = {}, git: gitOverrides = {}, github: githubOverrides = {} } = {}) {
  const issue = {
    id: "I_17",
    number: 17,
    title: "Accueil onboardé",
    state: "OPEN",
    url: "https://github.com/valakama/VibeBoarding/issues/17",
    body: BODY,
    status: "Backlog",
    assignees: [],
    labels: ["P0"],
    linkedBranches: [],
    openPullRequests: [],
    blockedBy: [],
    ...issueOverrides,
  };
  const assigneesAfterClaim = githubOverrides.assigneesAfterClaim ?? ["NdHounaoui"];
  let claimed = false;
  const github = {
    repository: () => ({ owner: "valakama", name: "VibeBoarding" }),
    viewerLogin: () => "NdHounaoui",
    getIssue: vi.fn(() => (claimed ? { ...issue, assignees: assigneesAfterClaim } : issue)),
    ticketsInProgress: vi.fn(() => []),
    myOpenIssues: vi.fn(() => []),
    claim: vi.fn(() => {
      claimed = true;
    }),
    unassignSelf: vi.fn(),
    issueStatuses: vi.fn(() => [
      { id: "IS_todo", name: "Todo" },
      { id: "IS_progress", name: "In progress" },
    ]),
    setIssueStatus: vi.fn(),
    createLinkedBranch: vi.fn(),
    ...githubOverrides,
  };
  const git = {
    isClean: () => true,
    fetch: vi.fn(),
    localBranchExists: () => false,
    switchTo: vi.fn(),
    switchTracking: vi.fn(),
    ...gitOverrides,
  };
  const output = [];
  const log = { info: (m) => output.push(m), warn: (m) => output.push(m), error: (m) => output.push(m) };
  return { github, git, output, run: (argv) => takeTicket({ argv, github, git, log, config }) };
}

describe("takeTicket — prise d'un ticket libre", () => {
  it("assigne avec « en cours », passe In progress, crée la branche liée et bascule dessus", () => {
    const { github, git, run } = setup();
    expect(run(["17"])).toBe(0);
    expect(github.claim).toHaveBeenCalledWith(17);
    expect(github.setIssueStatus).toHaveBeenCalledWith("I_17", "IS_progress");
    expect(github.createLinkedBranch).toHaveBeenCalledWith(17, { branch: "17-accueil-onboarde", base: "main" });
    expect(git.fetch).toHaveBeenCalledWith("17-accueil-onboarde");
    expect(git.switchTracking).toHaveBeenCalledWith("17-accueil-onboarde");
  });

  it("affiche la fiche du ticket : périmètre, critères à tester, tests demandés, étapes TDD", () => {
    const { run, output } = setup();
    run(["17"]);
    const text = output.join("\n");
    expect(text).toContain("Fichiers possédés (ne modifie rien d'autre) : `src/features/accueil/**`");
    expect(text).toContain("1. L'en-tête affiche le prénom.");
    expect(text).toContain("- Playwright : visite de /accueil.");
    expect(text).toContain("gh issue view 17 --comments");
  });

  it("signale une fiche sans fichiers possédés", () => {
    const { run, output } = setup({ issue: { body: "" } });
    expect(run(["17"])).toBe(0);
    expect(output.join("\n")).toMatch(/non précisés/);
  });

  it("accepte « #17 » et l'URL du ticket", () => {
    expect(setup().run(["#17"])).toBe(0);
    expect(setup().run(["https://github.com/valakama/VibeBoarding/issues/17"])).toBe(0);
  });

  it("continue avec un avertissement quand le statut natif ne peut pas être posé", () => {
    const { github, run, output } = setup({ github: { issueStatuses: () => [] } });
    expect(run(["17"])).toBe(0);
    expect(output.join("\n")).toMatch(/Statut natif non mis à jour.*« en cours »/);
    expect(github.createLinkedBranch).toHaveBeenCalled();
  });
});

describe("takeTicket — refus", () => {
  it("refuse un ticket déjà pris par un collègue sans rien modifier", () => {
    const { github, git, run, output } = setup({ issue: { assignees: ["Bontar0"] } });
    expect(run(["17"])).toBe(1);
    expect(output.join("\n")).toMatch(/@Bontar0/);
    expect(output.join("\n")).toMatch(/rien n'a été modifié/);
    expect(github.claim).not.toHaveBeenCalled();
    expect(github.createLinkedBranch).not.toHaveBeenCalled();
    expect(git.switchTracking).not.toHaveBeenCalled();
  });

  it("refuse un ticket dont les fichiers sont pris par un ticket en cours", () => {
    const other = { number: 8, title: "Structure", body: "## Fichiers\n**Possède** : `src/features/accueil/Header.tsx`.", assignees: ["Arnaud158"] };
    const { github, run, output } = setup({ github: { ticketsInProgress: () => [other] } });
    expect(run(["17"])).toBe(1);
    expect(output.join("\n")).toMatch(/#8 Structure \(@Arnaud158\)/);
    expect(github.claim).not.toHaveBeenCalled();
  });

  it("refuse de démarrer avec des modifications non commitées", () => {
    const { github, run, output } = setup({ git: { isClean: () => false } });
    expect(run(["17"])).toBe(1);
    expect(output.join("\n")).toMatch(/non commitées/);
    expect(github.getIssue).not.toHaveBeenCalled();
  });

  it("en --dry-run, prévient d'une copie de travail non propre sans s'arrêter", () => {
    const { run, output } = setup({ git: { isClean: () => false } });
    expect(run(["17", "--dry-run"])).toBe(0);
    expect(output.join("\n")).toMatch(/⚠ Ta copie de travail contient des modifications non commitées[\s\S]*Simulation/);
  });

  it("se retire et s'arrête quand un collègue a pris le ticket au même instant", () => {
    const { github, run, output } = setup({ github: { assigneesAfterClaim: ["NdHounaoui", "Bontar0"] } });
    expect(run(["17"])).toBe(1);
    expect(github.unassignSelf).toHaveBeenCalledWith(17);
    expect(github.createLinkedBranch).not.toHaveBeenCalled();
    expect(output.join("\n")).toMatch(/@Bontar0/);
  });

  it("affiche l'aide sans numéro de ticket, et sur demande", () => {
    const missing = setup();
    expect(missing.run([])).toBe(2);
    expect(missing.output.join("\n")).toMatch(/take-ticket\.mjs <numéro>/);
    expect(setup().run(["--help"])).toBe(0);
  });
});

describe("takeTicket — reprise et simulation", () => {
  it("reprend un ticket déjà à moi sur sa branche liée existante", () => {
    const { github, git, run } = setup({
      issue: { assignees: ["NdHounaoui"], labels: ["en cours"], linkedBranches: ["17-accueil"] },
      git: { localBranchExists: () => true },
    });
    expect(run(["17"])).toBe(0);
    expect(github.claim).not.toHaveBeenCalled();
    expect(github.createLinkedBranch).not.toHaveBeenCalled();
    expect(git.switchTo).toHaveBeenCalledWith("17-accueil");
  });

  it("n'effectue aucune modification en --dry-run mais montre la fiche", () => {
    const { github, git, run, output } = setup();
    expect(run(["17", "--dry-run"])).toBe(0);
    expect(github.claim).not.toHaveBeenCalled();
    expect(github.setIssueStatus).not.toHaveBeenCalled();
    expect(git.switchTracking).not.toHaveBeenCalled();
    expect(output.join("\n")).toMatch(/assignation à @NdHounaoui et étiquette « en cours », statut In progress, branche 17-accueil-onboarde/);
    expect(output.join("\n")).toContain("Fiche du ticket #17");
  });

  it("en --dry-run sur une reprise, n'annonce pas d'assignation", () => {
    const { run, output } = setup({ issue: { assignees: ["NdHounaoui"] } });
    expect(run(["17", "--dry-run"])).toBe(0);
    expect(output.join("\n")).toMatch(/Simulation : statut In progress/);
  });

  it("alerte quand la limite de travail en cours est atteinte", () => {
    const { run, output } = setup({ github: { myOpenIssues: () => [{ number: 3, title: "Autre ticket" }] } });
    expect(run(["17"])).toBe(0);
    expect(output.join("\n")).toMatch(/Limite de travail en cours \(1\).*#3 Autre ticket/);
  });
});

describe("takeTicket — robustesse (revue adversariale)", () => {
  it("départage une prise simultanée sans que les deux se retirent : le premier login alphabétique garde le ticket", () => {
    const { github, run, output } = setup({ github: { assigneesAfterClaim: ["NdHounaoui", "zoe"] } });
    expect(run(["17"])).toBe(0);
    expect(github.unassignSelf).not.toHaveBeenCalled();
    expect(output.join("\n")).toMatch(/@zoe.*retirer/);
  });

  it.each([["17", "--dryrun"], ["17", "18"]])("refuse des arguments inconnus plutôt que de prendre le ticket : %s %s", (...argv) => {
    const { github, run } = setup();
    expect(run(argv)).toBe(2);
    expect(github.claim).not.toHaveBeenCalled();
  });

  it("accepte le séparateur « -- » transmis par pnpm", () => {
    const { github, run } = setup();
    expect(run(["--", "17", "--dry-run"])).toBe(0);
    expect(github.claim).not.toHaveBeenCalled();
  });
});

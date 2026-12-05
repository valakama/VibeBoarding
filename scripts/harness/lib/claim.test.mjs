import { describe, expect, it } from "vitest";
import { evaluateClaim } from "./claim.mjs";

const freeIssue = {
  number: 17,
  title: "Accueil onboardé",
  state: "OPEN",
  body: "## Fichiers\n**Possède** : `src/features/accueil/**`, `src/app/(onboardee)/accueil/page.tsx`.",
  status: "Backlog",
  assignees: [],
  labels: ["P0", "onboardé"],
  linkedBranches: [],
  openPullRequests: [],
  blockedBy: [{ number: 8, title: "Structure de l'app", state: "CLOSED" }],
};

describe("evaluateClaim — ticket libre", () => {
  it("autorise la prise d'un ticket libre dont les dépendances sont fermées", () => {
    expect(evaluateClaim(freeIssue, "nassim", [])).toEqual({ verdict: "claim", blockers: [], warnings: [] });
  });

  it("prévient quand le ticket ne déclare aucun fichier possédé", () => {
    const result = evaluateClaim({ ...freeIssue, body: "## Contexte\nx" }, "nassim", []);
    expect(result.verdict).toBe("claim");
    expect(result.warnings[0]).toMatch(/Possède/);
  });

  it("ignore le ticket lui-même dans la liste des tickets en cours", () => {
    const self = { number: 17, title: "Accueil", body: freeIssue.body, assignees: [] };
    expect(evaluateClaim(freeIssue, "nassim", [self]).verdict).toBe("claim");
  });
});

describe("evaluateClaim — déjà pris", () => {
  it("bloque un ticket fermé", () => {
    const result = evaluateClaim({ ...freeIssue, state: "CLOSED" }, "nassim", []);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers.join()).toMatch(/fermé/);
  });

  it("bloque un ticket déjà assigné à un collègue en le nommant", () => {
    const result = evaluateClaim({ ...freeIssue, assignees: ["Bontar0"] }, "nassim", []);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers.join()).toMatch(/@Bontar0/);
  });

  it("bloque un ticket assigné à un bot (agent Copilot…)", () => {
    expect(evaluateClaim({ ...freeIssue, assignees: ["Copilot"] }, "nassim", []).verdict).toBe("blocked");
  });

  it.each([
    ["l'étiquette « en cours »", { labels: ["en cours"] }, /en cours/],
    ["le statut In progress", { status: "In progress" }, /In progress/],
    ["le statut In review", { status: "In review" }, /In review/],
    ["une branche liée", { linkedBranches: ["17-accueil"] }, /17-accueil/],
    ["une PR ouverte", { openPullRequests: [{ number: 40, author: "Arnaud158" }] }, /#40 par @Arnaud158/],
  ])("bloque un ticket sans assigné mais avec %s", (_sign, change, message) => {
    const result = evaluateClaim({ ...freeIssue, ...change }, "nassim", []);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers.join(" ")).toMatch(message);
  });

  it("n'a rien contre un statut Todo ou Backlog", () => {
    expect(evaluateClaim({ ...freeIssue, status: "Todo" }, "nassim", []).verdict).toBe("claim");
    expect(evaluateClaim({ ...freeIssue, status: null }, "nassim", []).verdict).toBe("claim");
  });
});

describe("evaluateClaim — ticket pas prêt", () => {
  it("bloque une tâche humaine, sans code", () => {
    const result = evaluateClaim({ ...freeIssue, labels: ["P0", "humain"] }, "nassim", []);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers.join()).toMatch(/sans code/);
  });

  it("bloque un ticket dont une dépendance est encore ouverte, en la nommant", () => {
    const blockedBy = [
      { number: 7, title: "Design system", state: "OPEN" },
      { number: 8, title: "Structure de l'app", state: "CLOSED" },
    ];
    const result = evaluateClaim({ ...freeIssue, blockedBy }, "nassim", []);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers.join()).toMatch(/#7 Design system/);
    expect(result.blockers.join()).not.toMatch(/#8/);
  });

  it("bloque un ticket dont les fichiers recoupent ceux d'un ticket en cours", () => {
    const other = { number: 8, title: "Structure de l'app", body: "## Fichiers\n**Possède** : `src/app/(onboardee)/**`.", assignees: ["Arnaud158"] };
    const result = evaluateClaim(freeIssue, "nassim", [other]);
    expect(result.verdict).toBe("blocked");
    expect(result.blockers[0]).toBe(
      "Fichiers déjà en cours de modification par #8 Structure de l'app (@Arnaud158) : `src/app/(onboardee)/accueil/page.tsx` ↔ `src/app/(onboardee)/**`.",
    );
  });

  it("cite une seule fois un chemin identique des deux côtés", () => {
    const other = { number: 18, title: "Agenda", body: "## Fichiers\n**Possède** : `src/features/accueil/**`.", assignees: [] };
    expect(evaluateClaim(freeIssue, "nassim", [other]).blockers[0]).toMatch(/#18 Agenda : `src\/features\/accueil\/\*\*`\.$/);
  });
});

describe("evaluateClaim — reprise", () => {
  it("reprend un ticket qui m'est déjà assigné, même en cours et avec sa branche", () => {
    const mine = { ...freeIssue, assignees: ["nassim"], labels: ["en cours"], linkedBranches: ["17-accueil"] };
    expect(evaluateClaim(mine, "nassim", [])).toEqual({ verdict: "resume", blockers: [], warnings: [] });
  });

  it("compare les logins sans tenir compte de la casse", () => {
    expect(evaluateClaim({ ...freeIssue, assignees: ["NdHounaoui"] }, "ndhounaoui", []).verdict).toBe("resume");
  });

  it("signale un binôme quand d'autres sont aussi assignés", () => {
    const result = evaluateClaim({ ...freeIssue, assignees: ["nassim", "Bontar0"] }, "nassim", []);
    expect(result.verdict).toBe("resume");
    expect(result.warnings[0]).toMatch(/@Bontar0/);
  });

  it("refuse de reprendre un ticket fermé", () => {
    expect(evaluateClaim({ ...freeIssue, state: "CLOSED", assignees: ["nassim"] }, "nassim", []).verdict).toBe("blocked");
  });
});

describe("evaluateClaim — robustesse (revue adversariale)", () => {
  const socle = { ...freeIssue, number: 8, body: "## Fichiers\n**Possède** : `src/app/(onboardee)/**`." };
  const dependent = {
    number: 15,
    title: "Brouillon de parcours",
    body: "## Fichiers\n**Possède** : `src/app/(onboardee)/brouillon/page.tsx`.\n\n## Dépendances\nBloqué par #7, #8.",
    assignees: ["Arnaud158"],
  };

  it("ne bloque pas un ticket sur un ticket en cours qui attend justement sa fusion", () => {
    expect(evaluateClaim(socle, "nassim", [dependent]).verdict).toBe("claim");
  });

  it("revérifie dépendances et conflits sur une reprise sans branche (simple pré-assignation)", () => {
    const preAssigned = { ...freeIssue, assignees: ["nassim"], blockedBy: [{ number: 8, title: "Structure", state: "OPEN" }] };
    expect(evaluateClaim(preAssigned, "nassim", []).verdict).toBe("blocked");
  });

  it("reprend sans revérifier quand la branche du ticket existe déjà", () => {
    const started = { ...freeIssue, assignees: ["nassim"], linkedBranches: ["17-accueil"], blockedBy: [{ number: 8, title: "S", state: "OPEN" }] };
    expect(evaluateClaim(started, "nassim", []).verdict).toBe("resume");
  });
});

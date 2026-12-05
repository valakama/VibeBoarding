import { describe, expect, it } from "vitest";

import {
  formatShortDate,
  lateMissionRows,
  seeAllLateLabel,
  sortRecentFeedback,
  validateReturnComment,
  type SuiviMission,
} from "./suivi";

const TODAY = "2026-12-04"; // vendredi

function mission(overrides: Partial<SuiviMission> = {}): SuiviMission {
  return {
    id: "m1",
    title: "Atelier roadmap avec les Sales",
    kind: "team",
    status: "todo",
    dueDate: "2026-11-27",
    onboardeeName: "Amina Diallo",
    ...overrides,
  };
}

describe("lateMissionRows", () => {
  it("décrit une mission en retard comme la planche : « +5 j », titre, onboardé, type", () => {
    expect(lateMissionRows([mission()], TODAY)).toEqual([
      {
        id: "m1",
        title: "Atelier roadmap avec les Sales",
        onboardeeName: "Amina Diallo",
        lateLabel: "+5 j",
        kindLabel: "mission d'équipe",
      },
    ]);
  });

  it("nomme une mission personnelle « mission personnelle »", () => {
    const [row] = lateMissionRows([mission({ kind: "personal" })], TODAY);
    expect(row.kindLabel).toBe("mission personnelle");
  });

  it("garde seulement les missions à faire ou à reprendre dont l'échéance est passée", () => {
    const rows = lateMissionRows(
      [
        mission({ id: "a-temps", dueDate: "2026-12-10" }),
        mission({ id: "sans-echeance", dueDate: null }),
        mission({ id: "terminee", status: "done" }),
        mission({ id: "deposee", status: "submitted" }),
        mission({ id: "a-reprendre", status: "returned" }),
        mission({ id: "en-retard" }),
      ],
      TODAY,
    );
    expect(rows.map((row) => row.id).sort()).toEqual(["a-reprendre", "en-retard"]);
  });

  it("trie du plus gros retard au plus petit", () => {
    const rows = lateMissionRows(
      [
        mission({ id: "un-jour", dueDate: "2026-12-03" }),
        mission({ id: "cinq-jours", dueDate: "2026-11-27" }),
        mission({ id: "trois-jours", dueDate: "2026-12-01" }),
      ],
      TODAY,
    );
    expect(rows.map((row) => row.lateLabel)).toEqual(["+5 j", "+3 j", "+1 j"]);
  });
});

describe("seeAllLateLabel", () => {
  it("annonce le nombre total de missions en retard", () => {
    expect(seeAllLateLabel(6)).toBe("Voir les 6 missions en retard");
  });
});

describe("validateReturnComment", () => {
  it("refuse un commentaire vide ou fait d'espaces", () => {
    expect(validateReturnComment("   ")).toEqual({
      ok: false,
      error: "Explique ce qu'il faut reprendre.",
    });
  });

  it("accepte un commentaire et retire les espaces autour", () => {
    expect(validateReturnComment("  Ajoute les chiffres de novembre. ")).toEqual({
      ok: true,
      comment: "Ajoute les chiffres de novembre.",
    });
  });
});

describe("formatShortDate", () => {
  it("affiche le jour et le mois abrégé, à l'heure de Paris", () => {
    expect(formatShortDate(new Date("2026-12-03T23:30:00Z"))).toBe("4 déc.");
  });
});

describe("sortRecentFeedback", () => {
  it("garde les plus récents d'abord, dans la limite demandée", () => {
    const at = (iso: string) => ({ id: iso, createdAt: new Date(iso) });
    const sorted = sortRecentFeedback([at("2026-12-01"), at("2026-12-03"), at("2026-12-02")], 2);
    expect(sorted.map((f) => f.id)).toEqual(["2026-12-03", "2026-12-02"]);
  });
});

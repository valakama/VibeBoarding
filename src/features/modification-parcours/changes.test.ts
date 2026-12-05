import { describe, expect, it } from "vitest";

import type { Draft, DraftMission } from "@/features/brouillon/types";

import {
  changedReferents,
  lockDoneMissions,
  moveMissionToStage,
  shiftDate,
  shiftStageDueDates,
  summarizeChanges,
} from "./changes";

function mission(id: string, patch: Partial<DraftMission> = {}): DraftMission {
  return {
    id,
    title: `Mission ${id}`,
    description: "",
    why: "",
    kind: "personal",
    objectiveId: null,
    validationType: "self",
    referentPersonId: null,
    dueDate: "2026-12-10",
    tagIds: [],
    sourceItemIds: [],
    prerequisiteIds: [],
    ...patch,
  };
}

function journey(): Draft {
  return {
    buddyPersonId: null,
    stages: [
      { id: "s1", period: "week_1", title: "Semaine 1", objective: "", missions: [mission("a"), mission("b")] },
      { id: "s2", period: "weeks_2_3", title: "Semaines 2 et 3", objective: "", missions: [mission("c")] },
    ],
  };
}

describe("shiftDate", () => {
  it("décale une date ISO de N jours, en passant le mois", () => {
    expect(shiftDate("2026-12-30", 3)).toBe("2027-01-02");
    expect(shiftDate("2026-12-10", -2)).toBe("2026-12-08");
  });
});

describe("shiftStageDueDates", () => {
  it("décale les échéances de l'étape sauf celles des missions terminées et celles sans date", () => {
    const draft = journey();
    draft.stages[0].missions.push(mission("sans-date", { dueDate: null }));
    const shifted = shiftStageDueDates(draft, "s1", 4, new Set(["b"]));
    expect(shifted.stages[0].missions.map((m) => m.dueDate)).toEqual(["2026-12-14", "2026-12-10", null]);
    expect(shifted.stages[1].missions[0].dueDate).toBe("2026-12-10");
  });
});

describe("moveMissionToStage", () => {
  it("retire la mission de son étape et l'ajoute à la fin de l'étape cible", () => {
    const moved = moveMissionToStage(journey(), "a", "s2");
    expect(moved.stages[0].missions.map((m) => m.id)).toEqual(["b"]);
    expect(moved.stages[1].missions.map((m) => m.id)).toEqual(["c", "a"]);
  });

  it("ne change rien si la mission est déjà dans l'étape cible", () => {
    const draft = journey();
    expect(moveMissionToStage(draft, "c", "s2")).toEqual(draft);
  });
});

describe("summarizeChanges", () => {
  it("résume ajouts, suppressions, reports, échéances et modifications", () => {
    const before = journey();
    const after = journey();
    after.stages[0].missions = [mission("a", { dueDate: "2026-12-14" })];
    after.stages[1].missions.push(mission("n1", { isNew: true }), mission("n2", { isNew: true }), mission("b"));
    after.stages[1].missions[0] = mission("c", { title: "Nouveau titre" });

    const summary = summarizeChanges(before, after);
    expect(summary.count).toBe(5);
    expect(summary.text).toBe(
      "2 missions ajoutées, 1 mission reportée à une autre étape, 1 échéance décalée au 14 déc., 1 mission modifiée",
    );
  });

  it("compte une suppression et accorde au pluriel les échéances décalées", () => {
    const before = journey();
    const after = journey();
    after.stages[0].missions = [mission("a", { dueDate: "2026-12-12" })];
    after.stages[1].missions = [mission("c", { dueDate: "2026-12-12" })];
    expect(summarizeChanges(before, after).text).toBe("1 mission supprimée, 2 échéances décalées");
  });

  it("ne compte rien quand le parcours est identique", () => {
    expect(summarizeChanges(journey(), journey())).toEqual({ count: 0, text: "" });
  });
});

describe("changedReferents", () => {
  it("ne garde que les référents nouveaux ou changés, regroupés par personne", () => {
    const before = journey();
    before.stages[0].missions[1].referentPersonId = "karim";
    const after = journey();
    after.stages[0].missions[0].referentPersonId = "laura";
    after.stages[0].missions[1].referentPersonId = "karim";
    after.stages[1].missions.push(mission("n", { isNew: true, title: "Café d'équipe", referentPersonId: "laura" }));

    expect(changedReferents(before, after)).toEqual([
      {
        personId: "laura",
        missions: [
          { title: "Mission a", periodLabel: "Semaine 1" },
          { title: "Café d'équipe", periodLabel: "Semaines 2 à 3" },
        ],
      },
    ]);
  });
});

describe("lockDoneMissions", () => {
  it("rétablit le contenu d'origine des missions terminées", () => {
    const original = journey();
    const submitted = journey();
    submitted.stages[0].missions[0] = mission("a", { title: "Modifiée en douce", dueDate: "2027-01-01" });

    const result = lockDoneMissions(original, submitted, new Set(["a"]));
    expect(result).toEqual({ ok: true, draft: original });
  });

  it("refuse la suppression d'une mission terminée", () => {
    const submitted = journey();
    submitted.stages[0].missions = [mission("b")];
    expect(lockDoneMissions(journey(), submitted, new Set(["a"]))).toEqual({
      ok: false,
      error: "Les missions terminées ne sont pas modifiables.",
    });
  });

  it("refuse le report d'une mission terminée vers une autre étape", () => {
    const submitted = moveMissionToStage(journey(), "a", "s2");
    expect(lockDoneMissions(journey(), submitted, new Set(["a"])).ok).toBe(false);
  });
});

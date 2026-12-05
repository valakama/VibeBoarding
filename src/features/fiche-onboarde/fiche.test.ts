import { describe, expect, it } from "vitest";

import {
  canViewFiche,
  durationSentence,
  headerStatus,
  JOURNEY_TARGET_DAYS,
  journeyAnalysis,
  missionPill,
  onboardeeComments,
  remindTarget,
  stageSteps,
  type FicheMission,
  type FicheStage,
} from "./fiche";

const TODAY = "2026-12-03"; // mercredi

function mission(overrides: Partial<FicheMission> & { title: string }): FicheMission {
  return {
    id: overrides.title,
    status: "todo",
    dueDate: null,
    completedAt: null,
    feedback: null,
    ...overrides,
  };
}

function stage(title: string, missions: FicheMission[], position = 0): FicheStage {
  return { id: title, title, period: "week_1", position, missions };
}

/** Fin de mission un jour donné, l'après-midi à Paris. */
function on(day: string): Date {
  return new Date(`${day}T15:00:00Z`);
}

describe("stageSteps", () => {
  it("marque terminées, en cours et à venir, avec le nombre de missions de l'étape en cours", () => {
    const steps = stageSteps([
      { ...stage("Avant ton arrivée", [mission({ title: "a", status: "done" })], 0), period: "before_arrival" },
      { ...stage("Découvrir Nébula", [mission({ title: "b", status: "done" }), mission({ title: "c" })], 1), period: "week_1" },
      { ...stage("Prendre ses marques", [mission({ title: "d" })], 2), period: "weeks_2_3" },
    ]);

    expect(steps.map((s) => s.state)).toEqual(["done", "current", "upcoming"]);
    expect(steps[0]).toMatchObject({ period: "Avant l'arrivée", title: "Avant ton arrivée", detail: "Terminé" });
    expect(steps[1].detail).toBe("En cours · 1 mission sur 2");
    expect(steps[2].detail).toBe("1 mission");
  });

  it("suit l'ordre des positions, pas celui de la requête", () => {
    const steps = stageSteps([stage("Deux", [mission({ title: "x" })], 1), stage("Un", [mission({ title: "y" })], 0)]);
    expect(steps.map((s) => s.title)).toEqual(["Un", "Deux"]);
  });

  it("compte une étape vide comme terminée avant l'étape en cours, « À venir » après", () => {
    const steps = stageSteps([
      { ...stage("Avant ton arrivée", [], 0), period: "before_arrival" },
      stage("Découvrir Nébula", [mission({ title: "a" })], 1),
      { ...stage("Autonomie", [], 2), period: "month_2" },
    ]);
    expect(steps.map((s) => [s.state, s.detail])).toEqual([
      ["done", "Terminé"],
      ["current", "En cours · 0 mission sur 1"],
      ["upcoming", "À venir"],
    ]);
  });

  it("ne garde aucune étape « en cours » quand tout est terminé", () => {
    const steps = stageSteps([stage("Un", [mission({ title: "a", status: "done" })])]);
    expect(steps.map((s) => s.state)).toEqual(["done"]);
  });
});

describe("missionPill", () => {
  it("traduit le statut affiché en pastille", () => {
    const current = { stageIsCurrent: true, today: TODAY };
    expect(missionPill(mission({ title: "a", status: "done" }), current)).toBe("done");
    expect(missionPill(mission({ title: "a", status: "submitted" }), current)).toBe("pending");
    expect(missionPill(mission({ title: "a", status: "returned" }), current)).toBe("returned");
    expect(missionPill(mission({ title: "a", dueDate: "2026-12-01" }), current)).toBe("late");
    expect(missionPill(mission({ title: "a" }), current)).toBe("progress");
    expect(missionPill(mission({ title: "a" }), { stageIsCurrent: false, today: TODAY })).toBe("todo");
  });
});

describe("remindTarget", () => {
  it("vise la mission la plus en retard", () => {
    const target = remindTarget(
      [
        mission({ title: "Un peu en retard", dueDate: "2026-12-02" }),
        mission({ title: "Très en retard", dueDate: "2026-11-25" }),
        mission({ title: "Pas encore due", dueDate: "2026-12-10" }),
      ],
      TODAY,
    );
    expect(target?.title).toBe("Très en retard");
  });

  it("sans retard, vise la prochaine échéance (ou à reprendre), jamais une mission en attente de validation", () => {
    const target = remindTarget(
      [
        mission({ title: "Déposée", status: "submitted", dueDate: "2026-12-04" }),
        mission({ title: "Plus tard", dueDate: "2026-12-20" }),
        mission({ title: "Bientôt", status: "returned", dueDate: "2026-12-05" }),
        mission({ title: "Sans date" }),
      ],
      TODAY,
    );
    expect(target?.title).toBe("Bientôt");
  });

  it("ne relance rien quand il ne reste rien à faire côté onboardé", () => {
    expect(remindTarget([mission({ title: "a", status: "done" }), mission({ title: "b", status: "submitted" })], TODAY)).toBeNull();
  });
});

describe("onboardeeComments", () => {
  it("liste les retours commentés, avec leur mission", () => {
    const comments = onboardeeComments([
      stage("Un", [
        mission({ title: "Utile", feedback: { useful: true, comment: "Super atelier" } }),
        mission({ title: "Sans commentaire", feedback: { useful: false, comment: null } }),
        mission({ title: "Sans retour" }),
      ]),
    ]);
    expect(comments).toEqual([{ missionTitle: "Utile", useful: true, comment: "Super atelier" }]);
  });
});

describe("journeyAnalysis", () => {
  const stages: FicheStage[] = [
    stage(
      "Découvrir Nébula",
      [
        mission({ title: "Accès", status: "done", dueDate: "2026-09-04", completedAt: on("2026-09-03"), feedback: { useful: true, comment: "Très clair" } }),
        mission({ title: "Café", status: "done", dueDate: "2026-09-04", completedAt: on("2026-09-04"), feedback: { useful: true, comment: null } }),
      ],
      0,
    ),
    stage(
      "Prendre ses marques",
      [
        mission({ title: "Quiz RGPD", status: "done", dueDate: "2026-09-11", completedAt: on("2026-09-16"), feedback: { useful: false, comment: "Trop théorique" } }),
        // Deux blocages : 8 jours ouvrés du 4 au 16 septembre, puis 7 du 16 au 25.
        mission({ title: "Démo", status: "done", dueDate: "2026-09-30", completedAt: on("2026-09-25") }),
      ],
      1,
    ),
  ];

  const analysis = journeyAnalysis({ stages, arrivalDate: "2026-09-01", completedAt: on("2026-10-31") });

  it("retient ce qui a bien marché : missions utiles et étapes dans les temps", () => {
    expect(analysis.wentWell.usefulMissions).toEqual([
      { title: "Accès", comment: "Très clair" },
      { title: "Café", comment: null },
    ]);
    expect(analysis.wentWell.stagesOnTime).toEqual(["Découvrir Nébula"]);
  });

  it("retient ce qui a été plus compliqué : étapes en retard, blocages, missions pas utiles", () => {
    expect(analysis.harder.lateStages).toEqual([{ title: "Prendre ses marques", lateMissions: 1, maxLateDays: 3 }]);
    expect(analysis.harder.blockedPeriods).toEqual([
      { from: "2026-09-04", to: "2026-09-16", workingDays: 8 },
      { from: "2026-09-16", to: "2026-09-25", workingDays: 7 },
    ]);
    expect(analysis.harder.notUsefulMissions).toEqual([{ title: "Quiz RGPD", comment: "Trop théorique" }]);
  });

  it("compare la durée totale à l'objectif de 45 jours", () => {
    expect(JOURNEY_TARGET_DAYS).toBe(45);
    expect(analysis.duration).toEqual({ days: 60, targetDays: 45, gapDays: 15 });
  });

  it("n'invente pas de durée sans date d'arrivée", () => {
    expect(journeyAnalysis({ stages, arrivalDate: null, completedAt: on("2026-10-31") }).duration).toBeNull();
  });

  it("ignore une étape vide pour « dans les temps »", () => {
    const empty = journeyAnalysis({ stages: [stage("Vide", [])], arrivalDate: "2026-09-01", completedAt: on("2026-09-20") });
    expect(empty.wentWell.stagesOnTime).toEqual([]);
  });
});

describe("canViewFiche", () => {
  it("ouvre la fiche à l'admin et au manager de l'onboardé seulement", () => {
    expect(canViewFiche({ id: "jeanne", role: "admin" }, "claire")).toBe(true);
    expect(canViewFiche({ id: "claire", role: "manager" }, "claire")).toBe(true);
    expect(canViewFiche({ id: "marc", role: "manager" }, "claire")).toBe(false);
    expect(canViewFiche({ id: "michel", role: "onboardee" }, "claire")).toBe(false);
    expect(canViewFiche({ id: "marc", role: "manager" }, null)).toBe(false);
  });
});

describe("durationSentence", () => {
  it("situe la durée par rapport à l'objectif", () => {
    expect(durationSentence({ days: 60, targetDays: 45, gapDays: 15 })).toBe("60 jours, soit 15 de plus que l'objectif de 45 jours.");
    expect(durationSentence({ days: 40, targetDays: 45, gapDays: -5 })).toBe("40 jours, soit 5 de moins que l'objectif de 45 jours.");
    expect(durationSentence({ days: 45, targetDays: 45, gapDays: 0 })).toBe("45 jours, pile dans l'objectif.");
    expect(durationSentence({ days: 1, targetDays: 45, gapDays: -44 })).toBe("1 jour, soit 44 de moins que l'objectif de 45 jours.");
  });
});

describe("headerStatus", () => {
  const missions = [mission({ title: "a", status: "done", completedAt: on("2026-12-02") }), mission({ title: "b", dueDate: "2026-12-10" })];

  it("donne la santé d'un parcours actif", () => {
    expect(headerStatus({ status: "active", missions, activatedAt: null }, TODAY)).toEqual({ pill: "done", label: "Dans les temps" });
    const late = [...missions, mission({ title: "c", dueDate: "2026-12-01" })];
    expect(headerStatus({ status: "active", missions: late, activatedAt: null }, TODAY)).toEqual({ pill: "late", label: "En retard" });
    const stalled = [mission({ title: "d", status: "done", completedAt: on("2026-11-20") }), mission({ title: "e" })];
    expect(headerStatus({ status: "active", missions: stalled, activatedAt: null }, TODAY)).toEqual({ pill: "returned", label: "Bloqué" });
  });

  it("annonce un parcours terminé ou pas encore lancé", () => {
    expect(headerStatus({ status: "completed", missions, activatedAt: null }, TODAY)).toEqual({ pill: "done", label: "Parcours terminé" });
    expect(headerStatus({ status: "draft_ready", missions: [], activatedAt: null }, TODAY).pill).toBe("todo");
  });
});

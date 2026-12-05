import { describe, expect, it } from "vitest";

import {
  currentStage,
  journeyProgress,
  nextRecommendedMission,
  onboardingHealth,
  prerequisiteWarnings,
  stageStatus,
} from "./journey";

describe("Avancement du parcours", () => {
  it("calcule les missions terminées et le pourcentage arrondi", () => {
    const missions = [
      { status: "done" as const },
      { status: "done" as const },
      { status: "todo" as const },
      { status: "submitted" as const },
      { status: "returned" as const },
      { status: "todo" as const },
    ];
    expect(journeyProgress(missions)).toEqual({ done: 2, total: 6, percent: 33 });
  });

  it("gère un parcours sans mission", () => {
    expect(journeyProgress([])).toEqual({ done: 0, total: 0, percent: 0 });
  });
});

describe("Étapes et étape en cours", () => {
  it("trouve la première étape avec au moins une mission non terminée, sans muter l'entrée", () => {
    const stages = [
      { id: "s2", position: 1, missions: [{ status: "todo" as const }] },
      { id: "s0", position: 0, missions: [{ status: "done" as const }] },
      { id: "s3", position: 2, missions: [{ status: "todo" as const }] },
    ];
    const current = currentStage(stages);
    expect(current?.id).toBe("s2");
    expect(stages.map((s) => s.id)).toEqual(["s2", "s0", "s3"]);
  });

  it("ignore une étape sans mission pour déterminer l'étape en cours", () => {
    const stages = [
      { id: "before", position: 0, missions: [] },
      { id: "w1", position: 1, missions: [{ status: "todo" as const }] },
    ];
    expect(currentStage(stages)?.id).toBe("w1");
  });

  it("renvoie null si toutes les missions sont terminées ou toutes les étapes sont vides", () => {
    expect(currentStage([{ id: "s1", position: 0, missions: [{ status: "done" as const }] }])).toBeNull();
    expect(currentStage([{ id: "s1", position: 0, missions: [] }])).toBeNull();
  });

  it("gère le statut d'une étape, y compris une étape sans mission", () => {
    expect(stageStatus({ missions: [] })).toBe("todo");
    expect(stageStatus({ missions: [] }, { isPast: true })).toBe("done");
    expect(stageStatus({ missions: [{ status: "done" }] })).toBe("done");
    expect(stageStatus({ missions: [{ status: "todo" }] }, { isCurrent: true })).toBe("in_progress");
    expect(stageStatus({ missions: [{ status: "done" }, { status: "todo" }] }, { isCurrent: false })).toBe("todo");
    expect(stageStatus({ missions: [{ status: "done" }, { status: "todo" }] })).toBe("in_progress");
    expect(stageStatus({ missions: [{ status: "todo" }] })).toBe("todo");
  });
});

describe("Prochaine mission recommandée et prérequis", () => {
  it("recommande la première mission non terminée dont les prérequis sont faits", () => {
    const missions = [
      { id: "m1", title: "Accès", status: "todo" as const },
      { id: "m2", title: "Ticket", status: "todo" as const },
      { id: "m3", title: "Charte", status: "todo" as const },
    ];
    // m2 dépend de m1 (non faite) ; m3 n'a pas de prérequis.
    const prerequisites = [{ missionId: "m2", prerequisiteMissionId: "m1" }];
    expect(nextRecommendedMission(missions, prerequisites)?.id).toBe("m1");

    // Si m1 dépend de m3 (non faite), c'est m3 qui passe devant m1.
    const reversed = [
      { missionId: "m1", prerequisiteMissionId: "m3" },
      { missionId: "m2", prerequisiteMissionId: "m1" },
    ];
    expect(nextRecommendedMission(missions, reversed)?.id).toBe("m3");
  });

  it("se rabat sur la première mission non terminée si aucune n'a ses prérequis faits", () => {
    const missions = [
      { id: "m1", title: "A", status: "todo" as const },
      { id: "m2", title: "B", status: "todo" as const },
    ];
    const prerequisites = [
      { missionId: "m1", prerequisiteMissionId: "external-1" },
      { missionId: "m2", prerequisiteMissionId: "external-2" },
    ];
    expect(nextRecommendedMission(missions, prerequisites)?.id).toBe("m1");
    expect(nextRecommendedMission([{ id: "m1", title: "A", status: "done" }], [])).toBeNull();
  });

  it("choisit la première mission sans prérequis bloquant dans l'ordre", () => {
    const missions = [
      { id: "m1", title: "A", status: "todo" as const },
      { id: "m2", title: "B", status: "submitted" as const },
    ];
    expect(nextRecommendedMission(missions, [{ missionId: "m1", prerequisiteMissionId: "m2" }])?.id).toBe("m2");
  });

  it("ignore les prérequis circulaires (directs, transitifs et sur soi-même)", () => {
    const missions = [
      { id: "m1", title: "A", status: "todo" as const },
      { id: "m2", title: "B", status: "todo" as const },
      { id: "m3", title: "C", status: "todo" as const },
    ];
    const cyclic = [
      { missionId: "m1", prerequisiteMissionId: "m1" },
      { missionId: "m1", prerequisiteMissionId: "m2" },
      { missionId: "m2", prerequisiteMissionId: "m3" },
      { missionId: "m3", prerequisiteMissionId: "m1" },
    ];
    expect(nextRecommendedMission(missions, cyclic)?.id).toBe("m1");
    expect(prerequisiteWarnings(missions[0], missions, cyclic)).toEqual([]);
  });

  it("avertit sans bloquer quand des prérequis non circulaires ne sont pas faits", () => {
    const missions = [
      { id: "m1", title: "Configurer tes accès", status: "todo" as const },
      { id: "m2", title: "Lire la charte", status: "done" as const },
      { id: "m3", title: "Corriger un premier ticket", status: "todo" as const },
    ];
    const prerequisites = [
      { missionId: "m3", prerequisiteMissionId: "m1" },
      { missionId: "m3", prerequisiteMissionId: "m2" },
    ];
    const warnings = prerequisiteWarnings(missions[2], missions, prerequisites);
    expect(warnings).toHaveLength(1);
    expect(warnings[0].prerequisite.id).toBe("m1");
    expect(warnings[0].message).toContain("fortement recommandé");
    expect(warnings[0].message).toContain("Configurer tes accès");
  });
});

describe("Santé de l'onboarding", () => {
  // 2026-11-30 est un lundi, 2026-12-07 est le lundi suivant (5 jours ouvrés plus tard).
  const today = "2026-12-07";

  it("est « on_track » si aucune mission n'est en retard et une mission a été terminée récemment", () => {
    const missions = [
      { status: "done" as const, dueDate: "2026-12-02", completedAt: new Date("2026-12-03T14:00:00Z") },
      { status: "todo" as const, dueDate: "2026-12-10", completedAt: null },
    ];
    expect(onboardingHealth(missions, today)).toBe("on_track");
  });

  it("est « on_track » quand toutes les missions sont terminées", () => {
    const missions = [
      { status: "done" as const, dueDate: "2026-11-20", completedAt: new Date("2026-11-20T10:00:00Z") },
    ];
    expect(onboardingHealth(missions, today)).toBe("on_track");
  });

  it("est « late » s'il y a au moins une mission en retard mais une activité récente", () => {
    const missions = [
      { status: "done" as const, dueDate: "2026-12-02", completedAt: "2026-12-04" },
      { status: "todo" as const, dueDate: "2026-12-04", completedAt: null },
    ];
    expect(onboardingHealth(missions, today)).toBe("late");
  });

  it("est « blocked » si aucune mission n'a été terminée depuis 5 jours ouvrés alors qu'il en reste", () => {
    const missions = [
      { status: "done" as const, dueDate: "2026-11-30", completedAt: "2026-11-30" },
      { status: "todo" as const, dueDate: "2026-12-15", completedAt: null },
    ];
    expect(onboardingHealth(missions, today)).toBe("blocked");
  });

  it("priorise « blocked » quand l'onboardé est à la fois bloqué ET en retard", () => {
    const missions = [
      { status: "done" as const, dueDate: "2026-11-25", completedAt: new Date("2026-11-27T16:00:00Z") },
      { status: "todo" as const, dueDate: "2026-12-01", completedAt: null },
    ];
    expect(onboardingHealth(missions, today)).toBe("blocked");
  });

  it("utilise referenceDate si aucune mission n'a encore été terminée", () => {
    const missions = [{ status: "todo" as const, dueDate: "2026-12-15", completedAt: null }];
    expect(onboardingHealth(missions, today, { referenceDate: "2026-11-30" })).toBe("blocked");
    expect(onboardingHealth(missions, today, { referenceDate: "2026-12-03" })).toBe("on_track");
  });
});

import { describe, expect, it } from "vitest";

import {
  dashboardKpis,
  dashboardSubtitle,
  filterByName,
  onboardeeStatus,
  sortByUrgency,
  teamObjectivesProgress,
  toOnboardeeRow,
  weekStartOf,
  type DashboardMission,
  type DashboardOnboarding,
  type OnboardeeRow,
} from "./dashboard";

const TODAY = "2026-12-05";

function mission(overrides: Partial<DashboardMission> = {}): DashboardMission {
  return { status: "todo", dueDate: null, completedAt: null, objectiveId: null, stageId: "s1", ...overrides };
}

function onboarding(overrides: Partial<DashboardOnboarding> = {}): DashboardOnboarding {
  return {
    id: "o1",
    name: "Michel Durand",
    jobTitle: "Développeur front-end",
    arrivalDate: "2026-12-02",
    status: "active",
    activatedAt: null,
    stages: [],
    missions: [],
    ...overrides,
  };
}

function row(overrides: Partial<OnboardeeRow> = {}): OnboardeeRow {
  return {
    id: "o1",
    name: "Michel Durand",
    jobTitle: null,
    arrivalDate: null,
    status: "on_track",
    stageTitle: null,
    progress: null,
    missions: null,
    ...overrides,
  };
}

describe("onboardeeStatus", () => {
  it("donne le statut des parcours pas encore actifs", () => {
    expect(onboardeeStatus(onboarding({ status: "invited" }), TODAY)).toBe("invited");
    expect(onboardeeStatus(onboarding({ status: "profile_validated" }), TODAY)).toBe("profile_validated");
    expect(onboardeeStatus(onboarding({ status: "generating" }), TODAY)).toBe("generating");
    expect(onboardeeStatus(onboarding({ status: "draft_ready" }), TODAY)).toBe("draft_ready");
    expect(onboardeeStatus(onboarding({ status: "completed" }), TODAY)).toBe("completed");
  });

  it("donne la santé d'un parcours actif", () => {
    const onTrack = onboarding({ missions: [mission({ dueDate: "2026-12-10" })] });
    const late = onboarding({
      missions: [mission({ status: "done", completedAt: new Date("2026-12-04T10:00:00Z") }), mission({ dueDate: "2026-12-03" })],
    });
    const blocked = onboarding({
      missions: [mission({ status: "done", completedAt: new Date("2026-11-20T10:00:00Z") }), mission()],
    });
    expect(onboardeeStatus(onTrack, TODAY)).toBe("on_track");
    expect(onboardeeStatus(late, TODAY)).toBe("late");
    expect(onboardeeStatus(blocked, TODAY)).toBe("blocked");
  });
});

describe("toOnboardeeRow", () => {
  it("résume un parcours actif : étape en cours, avancement et missions", () => {
    const result = toOnboardeeRow(
      onboarding({
        stages: [
          { id: "s1", title: "Avant l'arrivée", position: 0 },
          { id: "s2", title: "Découvrir Nébula", position: 1 },
        ],
        missions: [
          mission({ status: "done", stageId: "s1", completedAt: new Date("2026-12-04T10:00:00Z") }),
          mission({ status: "done", stageId: "s2", completedAt: new Date("2026-12-04T10:00:00Z") }),
          mission({ stageId: "s2", dueDate: "2026-12-01" }),
          mission({ stageId: "s2", dueDate: "2026-12-10" }),
        ],
      }),
      TODAY,
    );
    expect(result).toEqual({
      id: "o1",
      name: "Michel Durand",
      jobTitle: "Développeur front-end",
      arrivalDate: "2026-12-02",
      status: "late",
      stageTitle: "Découvrir Nébula",
      progress: 50,
      missions: { done: 2, inProgress: 1, late: 1 },
    });
  });

  it("n'affiche ni étape, ni avancement, ni missions avant l'activation", () => {
    const result = toOnboardeeRow(onboarding({ status: "draft_ready", missions: [mission()] }), TODAY);
    expect(result).toMatchObject({ status: "draft_ready", stageTitle: null, progress: null, missions: null });
  });
});

describe("sortByUrgency", () => {
  it("met le brouillon à relire en tête, puis bloqué, puis en retard, puis les autres", () => {
    const rows = [
      row({ id: "a", status: "on_track" }),
      row({ id: "b", status: "late" }),
      row({ id: "c", status: "invited" }),
      row({ id: "d", status: "blocked" }),
      row({ id: "e", status: "draft_ready" }),
    ];
    expect(sortByUrgency(rows).map((r) => r.id)).toEqual(["e", "d", "b", "a", "c"]);
  });

  it("ne modifie pas le tableau reçu", () => {
    const rows = [row({ id: "a", status: "on_track" }), row({ id: "b", status: "draft_ready" })];
    sortByUrgency(rows);
    expect(rows.map((r) => r.id)).toEqual(["a", "b"]);
  });
});

describe("filterByName", () => {
  const rows = [row({ id: "1", name: "Inès Lambert" }), row({ id: "2", name: "Thomas Girard" })];

  it("filtre par nom sans tenir compte de la casse ni des accents", () => {
    expect(filterByName(rows, "ines").map((r) => r.id)).toEqual(["1"]);
    expect(filterByName(rows, "  GIR ").map((r) => r.id)).toEqual(["2"]);
  });

  it("garde toutes les lignes quand la recherche est vide", () => {
    expect(filterByName(rows, " ")).toHaveLength(2);
  });
});

describe("dashboardKpis", () => {
  it("compte les onboardés actifs et additionne leurs missions", () => {
    const rows = [
      row({ status: "on_track", missions: { done: 2, inProgress: 3, late: 1 } }),
      row({ status: "blocked", missions: { done: 4, inProgress: 2, late: 3 } }),
      row({ status: "draft_ready" }),
    ];
    expect(dashboardKpis(rows)).toEqual({ active: 2, missionsDone: 6, missionsTotal: 15, inProgress: 5, late: 4 });
  });
});

describe("teamObjectivesProgress", () => {
  it("compte les onboardés actifs ayant atteint chaque objectif", () => {
    const objectives = [{ id: "obj1", title: "Livrer la v2" }];
    const onboardings = [
      onboarding({ id: "a", missions: [mission({ objectiveId: "obj1", status: "done" })] }),
      onboarding({ id: "b", missions: [mission({ objectiveId: "obj1" })] }),
      onboarding({ id: "c", status: "draft_ready", missions: [mission({ objectiveId: "obj1", status: "done" })] }),
    ];
    expect(teamObjectivesProgress(objectives, onboardings)).toEqual([
      { id: "obj1", title: "Livrer la v2", reached: 1, total: 2 },
    ]);
  });
});

describe("dashboardSubtitle", () => {
  it("annonce le nombre d'onboardés, l'équipe et la semaine", () => {
    expect(dashboardSubtitle(7, "Produit", TODAY)).toBe("7 onboardés dans l'équipe Produit · semaine du 30 novembre");
  });

  it("accorde au singulier et se passe d'équipe", () => {
    expect(dashboardSubtitle(1, null, TODAY)).toBe("1 onboardé · semaine du 30 novembre");
  });
});

describe("weekStartOf", () => {
  it("donne le lundi de la semaine", () => {
    expect(weekStartOf("2026-12-05")).toBe("2026-11-30");
    expect(weekStartOf("2026-11-30")).toBe("2026-11-30");
    expect(weekStartOf("2026-12-06")).toBe("2026-11-30");
  });
});

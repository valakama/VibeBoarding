import { describe, expect, it } from "vitest";

import {
  adminKpis,
  arrivalsByMonth,
  missionStatusBreakdown,
  onboardingHealthCounts,
  parsePeriod,
  periodStart,
  teamSupport,
  watchlist,
  type AdminMission,
  type AdminOnboarding,
} from "./stats";

const TODAY = "2026-12-04"; // vendredi

function done(completedOn: string, overrides: Partial<AdminMission> = {}): AdminMission {
  return {
    status: "done",
    dueDate: completedOn,
    completedAt: new Date(`${completedOn}T10:00:00Z`),
    kind: "personal",
    ...overrides,
  };
}

function todo(dueDate: string | null, overrides: Partial<AdminMission> = {}): AdminMission {
  return { status: "todo", dueDate, completedAt: null, kind: "personal", ...overrides };
}

function onboarding(overrides: Partial<AdminOnboarding> = {}): AdminOnboarding {
  return {
    id: "o",
    name: "Personne",
    teamName: "Produit",
    managerName: "Claire Petit",
    status: "active",
    arrivalDate: "2026-11-02",
    activatedAt: new Date("2026-10-28T09:00:00Z"),
    completedAt: null,
    missions: [],
    ...overrides,
  };
}

/** Actif, dans les temps : 1 mission sur 2 terminée hier. */
const MICHEL = onboarding({
  id: "michel",
  name: "Michel Durand",
  missions: [done("2026-12-03"), todo("2026-12-20")],
});

/** Actif, en retard : 1 mission sur 4, deux missions en retard. */
const AMINA = onboarding({
  id: "amina",
  name: "Amina Diallo",
  missions: [done("2026-12-02", { kind: "team" }), todo("2026-11-27", { kind: "team" }), todo("2026-12-01"), todo("2026-12-20")],
});

/** Actif, bloqué : rien de terminé depuis le 20 novembre. */
const HUGO = onboarding({
  id: "hugo",
  name: "Hugo Martin",
  teamName: "Sales",
  managerName: "Marc Leroy",
  missions: [done("2026-11-20"), todo("2026-12-03"), todo("2026-12-15"), todo("2026-12-20")],
});

/** Terminé en novembre, arrivé le 1er septembre (91 jours). */
const EMMA = onboarding({
  id: "emma",
  name: "Emma Roux",
  teamName: "Data",
  status: "completed",
  arrivalDate: "2026-09-01",
  completedAt: new Date("2026-12-01T16:00:00Z"),
  missions: [done("2026-09-10"), done("2026-12-01", { kind: "team" })],
});

/** Terminé au printemps : hors du trimestre et du mois, dans l'année. */
const NATHAN = onboarding({
  id: "nathan",
  name: "Nathan Petit",
  teamName: "Data",
  status: "completed",
  arrivalDate: "2026-03-02",
  completedAt: new Date("2026-04-11T16:00:00Z"),
  missions: [done("2026-03-10"), done("2026-04-10")],
});

/** Invitée, arrivée prévue le 14 décembre. */
const NINA = onboarding({
  id: "nina",
  name: "Nina Rousseau",
  teamName: "Design",
  status: "invited",
  arrivalDate: "2026-12-14",
  activatedAt: null,
  missions: [],
});

const ALL = [MICHEL, AMINA, HUGO, EMMA, NATHAN, NINA];

describe("parsePeriod", () => {
  it("lit la période de l'URL et retombe sur le trimestre", () => {
    expect(parsePeriod("mois")).toBe("month");
    expect(parsePeriod("annee")).toBe("year");
    expect(parsePeriod("trimestre")).toBe("quarter");
    expect(parsePeriod(undefined)).toBe("quarter");
    expect(parsePeriod("n'importe quoi")).toBe("quarter");
  });
});

describe("periodStart", () => {
  it("donne le premier jour du trimestre, du mois ou de l'année", () => {
    expect(periodStart("quarter", TODAY)).toBe("2026-10-01");
    expect(periodStart("month", TODAY)).toBe("2026-12-01");
    expect(periodStart("year", TODAY)).toBe("2026-01-01");
  });
});

describe("adminKpis", () => {
  it("compte les onboardings en cours et leurs équipes", () => {
    const kpis = adminKpis(ALL, "quarter", TODAY);
    expect(kpis.activeCount).toBe(3);
    expect(kpis.teamCount).toBe(2);
  });

  it("calcule l'avancement moyen des parcours en cours et l'écart avec la fin de la période précédente", () => {
    // Michel 50 %, Amina 25 %, Hugo 25 % → 33,3 %. Fin septembre : seule Emma était en cours, à 50 %.
    const quarter = adminKpis(ALL, "quarter", TODAY);
    expect(quarter.averageProgress).toBe(33);
    expect(quarter.progressDelta).toBe(-17);
    expect(quarter.comparisonLabel).toBe("vs trimestre précédent");

    // Fin novembre : Michel 0 %, Amina 0 %, Hugo 25 %, Emma 50 % → 18,75 % ; 33,3 - 18,75 ≈ +15 pts.
    const month = adminKpis(ALL, "month", TODAY);
    expect(month.progressDelta).toBe(15);
    expect(month.comparisonLabel).toBe("vs mois précédent");
  });

  it("compte les missions en retard sur les missions des parcours de la période", () => {
    const quarter = adminKpis(ALL, "quarter", TODAY);
    expect(quarter.lateMissions).toBe(3);
    expect(quarter.totalMissions).toBe(12);

    const year = adminKpis(ALL, "year", TODAY);
    expect(year.totalMissions).toBe(14);
  });

  it("mesure le délai d'autonomie des parcours terminés dans la période", () => {
    expect(adminKpis(ALL, "quarter", TODAY).autonomyDays).toBe(91);
    // Emma 91 j, Nathan 40 j → 66 j (arrondi).
    expect(adminKpis(ALL, "year", TODAY).autonomyDays).toBe(66);
    expect(adminKpis([MICHEL], "month", TODAY).autonomyDays).toBeNull();
  });

  it("n'a ni avancement moyen ni écart sans parcours en cours", () => {
    const kpis = adminKpis([NATHAN], "quarter", TODAY);
    expect(kpis.averageProgress).toBeNull();
    expect(kpis.progressDelta).toBeNull();
  });
});

describe("onboardingHealthCounts", () => {
  it("répartit les parcours en cours : dans les temps, en retard, bloqués", () => {
    expect(onboardingHealthCounts(ALL, TODAY)).toEqual({ on_track: 1, late: 1, blocked: 1 });
  });
});

describe("teamSupport", () => {
  it("liste les équipes dans l'ordre alphabétique, sans rang", () => {
    const { teams } = teamSupport(ALL, TODAY);
    expect(teams.map((team) => team.name)).toEqual(["Produit", "Sales"]);
    expect(teams[0]).toEqual({ name: "Produit", onboardees: 2, averageProgress: 38, lateOnboardees: 1 });
  });

  it("propose de l'aide aux équipes sous la moyenne", () => {
    // Moyenne 33 % ; Sales 25 %, avec un onboardé ayant une mission en retard.
    const { averageProgress, supportMessages } = teamSupport(ALL, TODAY);
    expect(averageProgress).toBe(33);
    expect(supportMessages).toEqual(["L'équipe Sales a besoin de soutien : 1 onboardé en retard"]);
  });

  it("explique l'écart quand l'équipe sous la moyenne n'a pas de retard", () => {
    const calm = onboarding({ id: "c", teamName: "Ops", missions: [todo("2026-12-20"), done("2026-12-03"), todo(null), todo(null)] });
    const ahead = onboarding({ id: "a", teamName: "Data", missions: [done("2026-12-03"), done("2026-12-02")] });
    expect(teamSupport([calm, ahead], TODAY).supportMessages).toEqual([
      "L'équipe Ops a besoin de soutien : 25 % d'avancement contre 63 % en moyenne",
    ]);
  });

  it("regroupe les onboardés sans équipe", () => {
    const { teams } = teamSupport([onboarding({ teamName: null, missions: [todo(null)] })], TODAY);
    expect(teams[0].name).toBe("Sans équipe");
  });
});

describe("arrivalsByMonth", () => {
  it("compte les arrivées sur 6 mois, du mois -4 au mois prochain, en séparant les prévues", () => {
    const months = arrivalsByMonth(ALL, TODAY);
    expect(months.map((m) => m.label)).toEqual(["août", "sept.", "oct.", "nov.", "déc.", "janv."]);
    expect(months.find((m) => m.month === "2026-09")).toMatchObject({ arrived: 1, planned: 0 });
    expect(months.find((m) => m.month === "2026-11")).toMatchObject({ arrived: 3, planned: 0 });
    expect(months.find((m) => m.month === "2026-12")).toMatchObject({ arrived: 0, planned: 1 });
  });
});

describe("missionStatusBreakdown", () => {
  it("répartit les missions de la période en terminées, en cours et en retard", () => {
    expect(missionStatusBreakdown(ALL, "quarter", TODAY)).toEqual({
      total: 12,
      done: 5,
      inProgress: 4,
      late: 3,
      teamDonePercent: 67,
      personalDonePercent: 33,
    });
  });

  it("donne des pourcentages nuls sans mission", () => {
    expect(missionStatusBreakdown([], "quarter", TODAY)).toMatchObject({
      total: 0,
      teamDonePercent: null,
      personalDonePercent: null,
    });
  });
});

describe("watchlist", () => {
  it("garde les parcours en retard ou bloqués, du plus de retards au moins", () => {
    expect(watchlist(ALL, TODAY)).toEqual([
      {
        id: "amina",
        name: "Amina Diallo",
        teamName: "Produit",
        managerName: "Claire Petit",
        progress: 25,
        lateMissions: 2,
        health: "late",
      },
      {
        id: "hugo",
        name: "Hugo Martin",
        teamName: "Sales",
        managerName: "Marc Leroy",
        progress: 25,
        lateMissions: 1,
        health: "blocked",
      },
    ]);
  });
});

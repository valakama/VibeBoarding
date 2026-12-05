import { describe, expect, it } from "vitest";

import {
  averageDurationByPeriod,
  objectiveReached,
  satisfactionRate,
  stageDurations,
} from "./stats";

describe("Taux de satisfaction", () => {
  it("calcule la part arrondie de retours utiles", () => {
    expect(satisfactionRate([{ useful: true }, { useful: true }, { useful: false }])).toBe(67);
    expect(satisfactionRate([{ useful: true }, { useful: false }])).toBe(50);
    expect(satisfactionRate([{ useful: false }])).toBe(0);
  });

  it("renvoie null s'il n'y a aucun retour", () => {
    expect(satisfactionRate([])).toBeNull();
  });
});

describe("Objectif atteint", () => {
  const objective = { id: "obj-1" };

  it("est atteint quand toutes les missions liées sont terminées (au moins une)", () => {
    const missions = [
      { objectiveId: "obj-1", status: "done" as const },
      { objectiveId: "obj-1", status: "done" as const },
      { objectiveId: "obj-2", status: "todo" as const },
    ];
    expect(objectiveReached(objective, missions)).toBe(true);
  });

  it("n'est pas atteint s'il reste une mission liée non terminée", () => {
    const missions = [
      { objectiveId: "obj-1", status: "done" as const },
      { objectiveId: "obj-1", status: "submitted" as const },
    ];
    expect(objectiveReached(objective, missions)).toBe(false);
  });

  it("n'est pas atteint s'il n'y a aucune mission liée", () => {
    expect(objectiveReached(objective, [{ objectiveId: "obj-2", status: "done" }])).toBe(false);
    expect(objectiveReached(objective, [])).toBe(false);
  });
});

describe("Moyennes de durée par période", () => {
  it("calcule la moyenne en jours pour chaque période et laisse null sans donnée", () => {
    const result = averageDurationByPeriod([
      { period: "week_1", startedAt: "2026-12-01", completedAt: "2026-12-05" }, // 4 j
      { period: "week_1", startedAt: "2026-12-01", completedAt: "2026-12-07" }, // 6 j
      { period: "month_2", startedAt: "2026-12-10", completedAt: "2026-12-25" }, // 15 j
      { period: "month_3", startedAt: "2026-12-10", completedAt: null }, // ignorée
    ]);

    expect(result).toEqual([
      { period: "before_arrival", averageDays: null, count: 0 },
      { period: "week_1", averageDays: 5, count: 2 },
      { period: "weeks_2_3", averageDays: null, count: 0 },
      { period: "month_2", averageDays: 15, count: 1 },
      { period: "month_3", averageDays: null, count: 0 },
    ]);
  });

  it("calcule la durée d'une étape à partir de ses missions terminées", () => {
    const result = averageDurationByPeriod([
      {
        period: "week_1",
        missions: [
          { status: "done", completedAt: new Date("2026-12-01T10:00:00Z") },
          { status: "done", completedAt: new Date("2026-12-04T16:00:00Z") },
        ],
      },
      {
        period: "weeks_2_3",
        missions: [
          { status: "done", completedAt: "2026-12-05" },
          { status: "todo", completedAt: null }, // étape non terminée → ignorée
        ],
      },
      {
        period: "month_2",
        missions: [], // étape vide → ignorée
      },
    ]);

    expect(result.find((r) => r.period === "week_1")).toEqual({
      period: "week_1",
      averageDays: 3,
      count: 1,
    });
    expect(result.find((r) => r.period === "weeks_2_3")?.count).toBe(0);
    expect(result.find((r) => r.period === "month_2")?.count).toBe(0);
  });

  it("chaîne les étapes terminées d'un parcours à partir d'une date de départ", () => {
    const stages = [
      {
        period: "week_1" as const,
        position: 1,
        missions: [{ status: "done" as const, completedAt: "2026-12-05" }],
      },
      {
        period: "before_arrival" as const,
        position: 0,
        missions: [{ status: "done" as const, completedAt: "2026-12-01" }],
      },
      {
        period: "weeks_2_3" as const,
        position: 2,
        missions: [{ status: "todo" as const, completedAt: null }],
      },
    ];

    const durations = stageDurations(stages, "2026-11-28");
    expect(durations).toEqual([
      { period: "before_arrival", startedAt: "2026-11-28", completedAt: "2026-12-01" },
      { period: "week_1", startedAt: "2026-12-01", completedAt: "2026-12-05" },
    ]);
  });
});

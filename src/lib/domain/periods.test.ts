import { describe, expect, it } from "vitest";

import { PERIOD_LABELS, PERIODS, defaultDueDate, periodIndex, periodLabel } from "./periods";

describe("Périodes du parcours", () => {
  it("liste les cinq périodes dans l'ordre chronologique", () => {
    expect(PERIODS).toEqual([
      "before_arrival",
      "week_1",
      "weeks_2_3",
      "month_2",
      "month_3",
    ]);
  });

  it("donne l'index de chaque période", () => {
    expect(PERIODS.map(periodIndex)).toEqual([0, 1, 2, 3, 4]);
  });

  it("associe le libellé français exact de la maquette", () => {
    expect(PERIOD_LABELS).toEqual({
      before_arrival: "Avant l'arrivée",
      week_1: "Semaine 1",
      weeks_2_3: "Semaines 2 à 3",
      month_2: "Mois 2",
      month_3: "Mois 3",
    });
    expect(periodLabel("weeks_2_3")).toBe("Semaines 2 à 3");
  });
});

describe("Échéance par défaut selon la période", () => {
  // 2026-12-07 est un lundi.
  it("place « Avant l'arrivée » à la veille de l'arrivée", () => {
    expect(defaultDueDate("2026-12-07", "before_arrival")).toBe("2026-12-06");
    expect(defaultDueDate("2026-12-02", "before_arrival")).toBe("2026-12-01");
  });

  it("place la fin de semaine 1 au vendredi quand l'arrivée est un lundi", () => {
    expect(defaultDueDate("2026-12-07", "week_1")).toBe("2026-12-11");
  });

  it("ramène une échéance qui tombe le week-end au vendredi précédent", () => {
    // 2026-11-30 + 6 = 2026-12-06 (dimanche) → vendredi 2026-12-04
    expect(defaultDueDate("2026-11-30", "week_1")).toBe("2026-12-04");
  });

  it("calcule la fin de semaine 3, du mois 2 et du mois 3 dans l'ordre", () => {
    const arrival = "2026-12-07"; // lundi
    const w3 = defaultDueDate(arrival, "weeks_2_3");
    const m2 = defaultDueDate(arrival, "month_2");
    const m3 = defaultDueDate(arrival, "month_3");

    expect(w3).toBe("2026-12-25");
    expect(m2).toBe("2027-02-04");
    expect(m3).toBe("2027-03-05");
    expect(w3 < m2 && m2 < m3).toBe(true);
  });

  it("conserve une date ouvrée telle quelle en semaine 1", () => {
    // 2026-12-02 (mercredi) + 6 = 2026-12-08 (mardi)
    expect(defaultDueDate("2026-12-02", "week_1")).toBe("2026-12-08");
  });
});

import { describe, expect, it } from "vitest";

import {
  addDays,
  dayNumber,
  daysBetween,
  formatDayNumber,
  isWorkingDay,
  latestDate,
  rollBackToWorkingDay,
  toIsoDate,
  workingDaysBetween,
} from "./calendar";

// Repères : le 2026-12-04 est un vendredi, le 2026-12-05 un samedi, le 2026-12-07 un lundi.

describe("Jour d'un instant à Paris", () => {
  it("donne la date du jour au format YYYY-MM-DD", () => {
    expect(toIsoDate(new Date("2026-12-05T10:00:00Z"))).toBe("2026-12-05");
  });

  it("passe au lendemain après minuit à Paris (UTC+1 en hiver)", () => {
    expect(toIsoDate(new Date("2026-12-05T23:30:00Z"))).toBe("2026-12-06");
  });

  it("suit l'heure d'été (UTC+2)", () => {
    expect(toIsoDate(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
  });
});

describe("Ajout de jours", () => {
  it("ajoute des jours en changeant de mois et d'année", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
  });

  it("retire des jours avec un nombre négatif", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
});

describe("Jours calendaires entre deux dates", () => {
  it("compte les jours de la première à la seconde", () => {
    expect(daysBetween("2026-12-02", "2026-12-05")).toBe(3);
  });

  it("est négatif si la seconde date est avant la première", () => {
    expect(daysBetween("2026-12-05", "2026-12-02")).toBe(-3);
  });

  it("ne se trompe pas au changement d'heure", () => {
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
  });
});

describe("Jours ouvrés", () => {
  it("reconnaît un jour de semaine", () => {
    expect(isWorkingDay("2026-12-04")).toBe(true);
  });

  it("exclut le samedi et le dimanche", () => {
    expect(isWorkingDay("2026-12-05")).toBe(false);
    expect(isWorkingDay("2026-12-06")).toBe(false);
  });

  it("compte du lundi au vendredi de la même semaine", () => {
    expect(workingDaysBetween("2026-11-30", "2026-12-04")).toBe(4);
  });

  it("ne compte pas le week-end : du vendredi au lundi, 1 jour ouvré", () => {
    expect(workingDaysBetween("2026-12-04", "2026-12-07")).toBe(1);
  });

  it("ne compte aucun jour ouvré du samedi au lundi", () => {
    expect(workingDaysBetween("2026-12-05", "2026-12-07")).toBe(0);
  });

  it("compte 5 jours ouvrés par semaine complète", () => {
    expect(workingDaysBetween("2026-11-30", "2026-12-14")).toBe(10);
  });

  it("vaut 0 pour une même date", () => {
    expect(workingDaysBetween("2026-12-04", "2026-12-04")).toBe(0);
  });

  it("est négatif si la seconde date est avant la première", () => {
    expect(workingDaysBetween("2026-12-07", "2026-12-04")).toBe(-1);
  });

  it("ramène un jour de week-end au vendredi précédent", () => {
    expect(rollBackToWorkingDay("2026-12-06")).toBe("2026-12-04");
  });

  it("garde un jour ouvré tel quel", () => {
    expect(rollBackToWorkingDay("2026-12-07")).toBe("2026-12-07");
  });
});

describe("Date la plus récente", () => {
  it("renvoie la plus récente des dates", () => {
    expect(latestDate(["2026-12-02", "2026-12-07", "2026-11-30"])).toBe("2026-12-07");
  });

  it("renvoie null sans date", () => {
    expect(latestDate([])).toBeNull();
  });
});

describe("Numéro du jour d'intégration", () => {
  it("vaut 1 le jour de l'arrivée", () => {
    expect(dayNumber("2026-12-02", "2026-12-02")).toBe(1);
  });

  it("vaut 4 le 4e jour (arrivée il y a 3 jours, week-end compris)", () => {
    expect(dayNumber("2026-12-02", "2026-12-05")).toBe(4);
  });

  it("est négatif avant l'arrivée : -3 trois jours avant", () => {
    expect(dayNumber("2026-12-08", "2026-12-05")).toBe(-3);
  });

  it("vaut -1 la veille de l'arrivée (jamais 0)", () => {
    expect(dayNumber("2026-12-06", "2026-12-05")).toBe(-1);
  });

  it("s'affiche « Jour 4 » après l'arrivée", () => {
    expect(formatDayNumber(4)).toBe("Jour 4");
  });

  it("s'affiche « J-3 » avant l'arrivée", () => {
    expect(formatDayNumber(-3)).toBe("J-3");
  });
});

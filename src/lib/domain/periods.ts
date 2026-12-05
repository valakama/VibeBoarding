import type { StagePeriod } from "@/db/schema";

import { addDays, rollBackToWorkingDay, type IsoDate } from "./calendar";

/** Périodes d'un parcours, dans l'ordre chronologique. */
export const PERIODS: readonly StagePeriod[] = [
  "before_arrival",
  "week_1",
  "weeks_2_3",
  "month_2",
  "month_3",
];

/** Libellés français des périodes (planche Main et AdminConfig). */
export const PERIOD_LABELS: Record<StagePeriod, string> = {
  before_arrival: "Avant l'arrivée",
  week_1: "Semaine 1",
  weeks_2_3: "Semaines 2 à 3",
  month_2: "Mois 2",
  month_3: "Mois 3",
};

export function periodIndex(period: StagePeriod): number {
  return PERIODS.indexOf(period);
}

export function periodLabel(period: StagePeriod): string {
  return PERIOD_LABELS[period];
}

const PERIOD_END_DAY_OFFSET: Record<Exclude<StagePeriod, "before_arrival">, number> = {
  week_1: 6,
  weeks_2_3: 20,
  month_2: 59,
  month_3: 89,
};

/**
 * Échéance par défaut pour une période, relative à la date d'arrivée :
 * veille de l'arrivée avant l'arrivée, puis fin de semaine 1 / semaine 3 / mois 2 / mois 3
 * (ramenée au dernier jour ouvré si elle tombe un week-end).
 */
export function defaultDueDate(arrivalDate: IsoDate, period: StagePeriod): IsoDate {
  if (period === "before_arrival") {
    return addDays(arrivalDate, -1);
  }
  return rollBackToWorkingDay(addDays(arrivalDate, PERIOD_END_DAY_OFFSET[period]));
}

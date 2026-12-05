import type { MissionStatus, StagePeriod } from "@/db/schema";

import { daysBetween, latestDate, toIsoDate, type IsoDate } from "./calendar";
import { PERIODS } from "./periods";

export type PeriodDurationInput = {
  period: StagePeriod;
  startedAt?: Date | IsoDate | null;
  completedAt?: Date | IsoDate | null;
  missions?: readonly {
    status: MissionStatus;
    completedAt: Date | IsoDate | null;
  }[];
};

export type PeriodDurationAverage = {
  period: StagePeriod;
  averageDays: number | null;
  count: number;
};

/** Part (en %) des retours marqués « utile », ou `null` s'il n'y a aucun retour. */
export function satisfactionRate(feedbacks: readonly { useful: boolean }[]): number | null {
  if (feedbacks.length === 0) return null;
  const usefulCount = feedbacks.filter((f) => f.useful).length;
  return Math.round((usefulCount / feedbacks.length) * 100);
}

/** Un objectif est atteint quand toutes ses missions liées sont terminées (et qu'il y en a au moins une). */
export function objectiveReached(
  objective: { id: string },
  missions: readonly { objectiveId: string | null; status: MissionStatus }[],
): boolean {
  const linked = missions.filter((m) => m.objectiveId === objective.id);
  return linked.length > 0 && linked.every((m) => m.status === "done");
}

function toDay(value: Date | IsoDate): IsoDate {
  return typeof value === "string" ? value : toIsoDate(value);
}

function earliestDate(dates: readonly IsoDate[]): IsoDate | null {
  return dates.reduce<IsoDate | null>(
    (earliest, date) => (earliest === null || date < earliest ? date : earliest),
    null,
  );
}

function missionCompletionDays(
  missions: readonly { status: MissionStatus; completedAt: Date | IsoDate | null }[],
): IsoDate[] {
  if (missions.length === 0 || !missions.every((m) => m.status === "done")) return [];
  return missions.filter((m) => m.completedAt != null).map((m) => toDay(m.completedAt!));
}

function stageDurationDays(stage: PeriodDurationInput): number | null {
  if (stage.startedAt != null && stage.completedAt != null) {
    return Math.max(0, daysBetween(toDay(stage.startedAt), toDay(stage.completedAt)));
  }
  if (!stage.missions) return null;

  const doneDays = missionCompletionDays(stage.missions);
  const end = latestDate(doneDays);
  if (end === null) return null;

  const start = stage.startedAt != null ? toDay(stage.startedAt) : earliestDate(doneDays)!;
  return Math.max(0, daysBetween(start, end));
}

/**
 * Extrait les intervalles `{ period, startedAt, completedAt }` des étapes terminées d'un parcours,
 * en chaînant la fin d'une étape sur le début de la suivante.
 */
export function stageDurations(
  stages: readonly {
    period: StagePeriod;
    position: number;
    missions: readonly { status: MissionStatus; completedAt: Date | IsoDate | null }[];
  }[],
  initialStart?: Date | IsoDate | null,
): PeriodDurationInput[] {
  const ordered = [...stages].sort((a, b) => a.position - b.position);
  let cursor = initialStart != null ? toDay(initialStart) : null;
  const result: PeriodDurationInput[] = [];

  for (const stage of ordered) {
    const doneDays = missionCompletionDays(stage.missions);
    const end = latestDate(doneDays);
    if (end === null) continue;

    const start = cursor ?? earliestDate(doneDays)!;
    result.push({ period: stage.period, startedAt: start, completedAt: end });
    cursor = end;
  }
  return result;
}

/** Durée moyenne (en jours calendaires) des étapes terminées, par période dans l'ordre. */
export function averageDurationByPeriod(
  stages: readonly PeriodDurationInput[],
): PeriodDurationAverage[] {
  const totals = new Map<StagePeriod, { sum: number; count: number }>();
  for (const stage of stages) {
    const days = stageDurationDays(stage);
    if (days === null) continue;
    const entry = totals.get(stage.period) ?? { sum: 0, count: 0 };
    entry.sum += days;
    entry.count += 1;
    totals.set(stage.period, entry);
  }

  return PERIODS.map((period) => {
    const entry = totals.get(period);
    if (!entry) return { period, averageDays: null, count: 0 };
    return {
      period,
      averageDays: Math.round(entry.sum / entry.count),
      count: entry.count,
    };
  });
}

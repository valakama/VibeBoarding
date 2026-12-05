import type { MissionStatus, StagePeriod } from "@/db/schema";
import { periodStart, type AdminPeriod } from "@/features/admin-vue/stats";
import {
  averageDurationByPeriod,
  PERIOD_LABELS,
  satisfactionRate,
  stageDurations,
  type IsoDate,
} from "@/lib/domain";

export type QualityOnboardingStages = {
  arrivalDate: IsoDate | null;
  activatedAt: IsoDate | null;
  stages: readonly {
    period: StagePeriod;
    position: number;
    missions: readonly { status: MissionStatus; completedAt: IsoDate | null }[];
  }[];
};

export type QualityFeedback = {
  missionTitle: string;
  useful: boolean;
  comment: string | null;
  createdAt: IsoDate;
  teamName: string | null;
};

export type QualityReferentMission = {
  referentId: string;
  referentName: string;
  referentJobTitle: string | null;
  date: IsoDate;
};

export type QualityDataset = {
  onboardings: QualityOnboardingStages[];
  feedbacks: QualityFeedback[];
  referentMissions: QualityReferentMission[];
  today: IsoDate;
};

export type StageTimeRow = {
  period: StagePeriod;
  label: string;
  averageDays: number | null;
  count: number;
  slowest: boolean;
};

export type SatisfactionMonth = { month: string; label: string; rate: number; count: number };
export type SatisfactionTeam = { teamName: string; rate: number; count: number };

export type SatisfactionSummary = {
  overallRate: number | null;
  totalCount: number;
  byMonth: SatisfactionMonth[];
  byTeam: SatisfactionTeam[];
};

export type ProblemMissionRow = {
  title: string;
  notUsefulCount: number;
  totalCount: number;
  notUsefulRate: number;
  excerpts: string[];
};

export type ReferentLoadRow = {
  id: string;
  name: string;
  jobTitle: string | null;
  missionCount: number;
};

function isInRange(day: IsoDate, start: IsoDate, end: IsoDate): boolean {
  return day >= start && day <= end;
}

function formatMonthLabel(yearMonth: string): string {
  const date = new Date(`${yearMonth}-15T12:00:00Z`);
  return new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" }).format(date);
}

export function stageTimeStats(
  onboardings: readonly QualityOnboardingStages[],
  period: AdminPeriod,
  today: IsoDate,
): { periods: StageTimeRow[] } {
  const start = periodStart(period, today);
  const intervals = onboardings.flatMap((o) => {
    const baseStart = o.arrivalDate ?? o.activatedAt;
    return stageDurations(o.stages, baseStart).filter(
      (item) => typeof item.completedAt === "string" && isInRange(item.completedAt, start, today),
    );
  });

  const averages = averageDurationByPeriod(intervals);
  const maxDays = Math.max(0, ...averages.map((a) => a.averageDays ?? 0));

  return {
    periods: averages.map((a) => ({
      period: a.period,
      label: PERIOD_LABELS[a.period],
      averageDays: a.averageDays,
      count: a.count,
      slowest: maxDays > 0 && a.averageDays === maxDays,
    })),
  };
}

function groupByKey<T>(items: readonly T[], keyOf: (item: T) => string): Map<string, T[]> {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return map;
}

export function satisfactionStats(
  feedbacks: readonly QualityFeedback[],
  period: AdminPeriod,
  today: IsoDate,
): SatisfactionSummary {
  const start = periodStart(period, today);
  const scoped = feedbacks.filter((f) => isInRange(f.createdAt, start, today));

  const byMonthMap = groupByKey(scoped, (f) => f.createdAt.slice(0, 7));
  const byMonth: SatisfactionMonth[] = [...byMonthMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, list]) => ({
      month,
      label: formatMonthLabel(month),
      rate: satisfactionRate(list) ?? 0,
      count: list.length,
    }));

  const withTeam = scoped.filter((f) => Boolean(f.teamName));
  const byTeamMap = groupByKey(withTeam, (f) => f.teamName!);
  const byTeam: SatisfactionTeam[] = [...byTeamMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "fr"))
    .map(([teamName, list]) => ({
      teamName,
      rate: satisfactionRate(list) ?? 0,
      count: list.length,
    }));

  return {
    overallRate: satisfactionRate(scoped),
    totalCount: scoped.length,
    byMonth,
    byTeam,
  };
}

export function problemMissionsStats(
  feedbacks: readonly QualityFeedback[],
  period: AdminPeriod,
  today: IsoDate,
  limit = 5,
): ProblemMissionRow[] {
  const start = periodStart(period, today);
  const scoped = feedbacks.filter((f) => isInRange(f.createdAt, start, today));
  const byTitle = groupByKey(scoped, (f) => f.missionTitle.trim());

  const rows: ProblemMissionRow[] = [];
  for (const [title, list] of byTitle.entries()) {
    const negatives = list.filter((f) => !f.useful);
    if (negatives.length === 0) continue;
    const excerpts = negatives
      .map((f) => f.comment?.trim() ?? "")
      .filter((text) => text.length > 0)
      .slice(0, 2);
    rows.push({
      title,
      notUsefulCount: negatives.length,
      totalCount: list.length,
      notUsefulRate: Math.round((negatives.length / list.length) * 100),
      excerpts,
    });
  }

  return rows
    .sort(
      (a, b) =>
        b.notUsefulCount - a.notUsefulCount ||
        b.notUsefulRate - a.notUsefulRate ||
        a.title.localeCompare(b.title, "fr"),
    )
    .slice(0, limit);
}

export function referentLoadStats(
  referentMissions: readonly QualityReferentMission[],
  period: AdminPeriod,
  today: IsoDate,
  limit = 8,
): ReferentLoadRow[] {
  const start = periodStart(period, today);
  const scoped = referentMissions.filter((m) => isInRange(m.date, start, today));
  const counts = new Map<string, ReferentLoadRow>();

  for (const item of scoped) {
    const existing = counts.get(item.referentId);
    if (existing) {
      existing.missionCount += 1;
    } else {
      counts.set(item.referentId, {
        id: item.referentId,
        name: item.referentName,
        jobTitle: item.referentJobTitle,
        missionCount: 1,
      });
    }
  }

  return [...counts.values()]
    .sort((a, b) => b.missionCount - a.missionCount || a.name.localeCompare(b.name, "fr"))
    .slice(0, limit);
}

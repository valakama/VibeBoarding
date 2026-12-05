import type { MissionKind, MissionStatus, OnboardingStatus } from "@/db/schema";
import {
  addDays,
  daysBetween,
  isLate,
  journeyProgress,
  onboardingHealth,
  toIsoDate,
  type IsoDate,
  type OnboardingHealth,
} from "@/lib/domain";

export type AdminMission = {
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  kind: MissionKind;
};

export type AdminOnboarding = {
  id: string;
  name: string;
  teamName: string | null;
  managerName: string | null;
  status: OnboardingStatus;
  arrivalDate: IsoDate | null;
  activatedAt: Date | null;
  completedAt: Date | null;
  missions: readonly AdminMission[];
};

// ── Période ────────────────────────────────────────────────────────────────

export type AdminPeriod = "quarter" | "month" | "year";

/** Valeurs de `?periode=` dans l'URL, dans l'ordre du sélecteur. */
export const PERIOD_OPTIONS: readonly { value: string; period: AdminPeriod; label: string }[] = [
  { value: "trimestre", period: "quarter", label: "Ce trimestre" },
  { value: "mois", period: "month", label: "Ce mois-ci" },
  { value: "annee", period: "year", label: "Cette année" },
];

const COMPARISON_LABELS: Record<AdminPeriod, string> = {
  quarter: "vs trimestre précédent",
  month: "vs mois précédent",
  year: "vs année précédente",
};

export function parsePeriod(value: string | undefined): AdminPeriod {
  return PERIOD_OPTIONS.find((option) => option.value === value)?.period ?? "quarter";
}

export function periodStart(period: AdminPeriod, today: IsoDate): IsoDate {
  const [year, month] = today.split("-").map(Number);
  if (period === "year") return `${year}-01-01`;
  const startMonth = period === "month" ? month : month - ((month - 1) % 3);
  return `${year}-${String(startMonth).padStart(2, "0")}-01`;
}

// ── Outils ─────────────────────────────────────────────────────────────────

function average(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function roundOrNull(value: number | null): number | null {
  return value === null ? null : Math.round(value);
}

function percent(part: number, total: number): number | null {
  return total === 0 ? null : Math.round((part / total) * 100);
}

function isActive(onboarding: AdminOnboarding): boolean {
  return onboarding.status === "active";
}

function completedDay(onboarding: AdminOnboarding): IsoDate | null {
  return onboarding.completedAt ? toIsoDate(onboarding.completedAt) : null;
}

/** Parcours démarré (actif ou terminé), arrivé au plus tard le `day` et pas encore terminé ce jour-là. */
function inProgressOn(onboarding: AdminOnboarding, day: IsoDate): boolean {
  if (onboarding.status !== "active" && onboarding.status !== "completed") return false;
  if (!onboarding.arrivalDate || onboarding.arrivalDate > day) return false;
  const completed = completedDay(onboarding);
  return completed === null || completed > day;
}

/** Parcours en cours à un moment de la période (y compris ceux terminés pendant). */
function inPeriod(onboarding: AdminOnboarding, start: IsoDate, today: IsoDate): boolean {
  if (onboarding.status !== "active" && onboarding.status !== "completed") return false;
  if (!onboarding.arrivalDate || onboarding.arrivalDate > today) return false;
  const completed = completedDay(onboarding);
  return completed === null || completed >= start;
}

/** Avancement (en %, non arrondi) d'un parcours à la fin du jour donné. */
function progressOn(onboarding: AdminOnboarding, day: IsoDate): number {
  const total = onboarding.missions.length;
  if (total === 0) return 0;
  const done = onboarding.missions.filter((m) => m.completedAt && toIsoDate(m.completedAt) <= day).length;
  return (done / total) * 100;
}

function currentProgress(onboarding: AdminOnboarding): number {
  const { done, total } = journeyProgress(onboarding.missions);
  return total === 0 ? 0 : (done / total) * 100;
}

function healthOf(onboarding: AdminOnboarding, today: IsoDate): OnboardingHealth {
  return onboardingHealth(onboarding.missions, today, { referenceDate: onboarding.activatedAt });
}

function lateCount(onboarding: AdminOnboarding, today: IsoDate): number {
  return onboarding.missions.filter((m) => isLate(m, today)).length;
}

function periodMissions(onboardings: readonly AdminOnboarding[], period: AdminPeriod, today: IsoDate) {
  const start = periodStart(period, today);
  return onboardings.filter((o) => inPeriod(o, start, today)).flatMap((o) => o.missions);
}

// ── Indicateurs ────────────────────────────────────────────────────────────

export type AdminKpis = {
  activeCount: number;
  teamCount: number;
  averageProgress: number | null;
  /** Écart en points avec la fin de la période précédente. */
  progressDelta: number | null;
  comparisonLabel: string;
  lateMissions: number;
  totalMissions: number;
  /** Jours moyens de l'arrivée à la fin du parcours, pour les parcours terminés dans la période. */
  autonomyDays: number | null;
};

export const AUTONOMY_TARGET_DAYS = 45;

function autonomyDays(onboardings: readonly AdminOnboarding[], start: IsoDate): number | null {
  const durations = onboardings.flatMap((o) => {
    const completed = completedDay(o);
    if (o.status !== "completed" || !completed || !o.arrivalDate || completed < start) return [];
    return [daysBetween(o.arrivalDate, completed)];
  });
  return roundOrNull(average(durations));
}

export function adminKpis(onboardings: readonly AdminOnboarding[], period: AdminPeriod, today: IsoDate): AdminKpis {
  const start = periodStart(period, today);
  const active = onboardings.filter(isActive);
  const current = average(active.map(currentProgress));
  const previousEnd = addDays(start, -1);
  const previous = average(onboardings.filter((o) => inProgressOn(o, previousEnd)).map((o) => progressOn(o, previousEnd)));
  const missions = periodMissions(onboardings, period, today);

  return {
    activeCount: active.length,
    teamCount: new Set(active.map((o) => o.teamName)).size,
    averageProgress: roundOrNull(current),
    progressDelta: current === null || previous === null ? null : Math.round(current - previous),
    comparisonLabel: COMPARISON_LABELS[period],
    lateMissions: missions.filter((m) => isLate(m, today)).length,
    totalMissions: missions.length,
    autonomyDays: autonomyDays(onboardings, start),
  };
}

// ── Graphiques ─────────────────────────────────────────────────────────────

export type HealthCounts = Record<OnboardingHealth, number>;

export function onboardingHealthCounts(onboardings: readonly AdminOnboarding[], today: IsoDate): HealthCounts {
  const counts: HealthCounts = { on_track: 0, late: 0, blocked: 0 };
  for (const onboarding of onboardings.filter(isActive)) counts[healthOf(onboarding, today)] += 1;
  return counts;
}

export type TeamProgress = { name: string; onboardees: number; averageProgress: number; lateOnboardees: number };

export type TeamSupport = { teams: TeamProgress[]; averageProgress: number | null; supportMessages: string[] };

const NO_TEAM = "Sans équipe";

function supportMessage(team: TeamProgress, average: number): string {
  const reason =
    team.lateOnboardees > 0
      ? `${team.lateOnboardees} ${team.lateOnboardees > 1 ? "onboardés" : "onboardé"} en retard`
      : `${team.averageProgress} % d'avancement contre ${Math.round(average)} % en moyenne`;
  return `L'équipe ${team.name} a besoin de soutien : ${reason}`;
}

/** Avancement moyen par équipe, dans l'ordre alphabétique (jamais un classement), et qui aider. */
export function teamSupport(onboardings: readonly AdminOnboarding[], today: IsoDate): TeamSupport {
  const active = onboardings.filter(isActive);
  const byTeam = new Map<string, AdminOnboarding[]>();
  for (const onboarding of active) {
    const name = onboarding.teamName ?? NO_TEAM;
    byTeam.set(name, [...(byTeam.get(name) ?? []), onboarding]);
  }

  const overall = average(active.map(currentProgress));
  const groups = [...byTeam.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "fr"))
    .map(([name, members]) => {
      const exact = average(members.map(currentProgress)) ?? 0;
      const team: TeamProgress = {
        name,
        onboardees: members.length,
        averageProgress: Math.round(exact),
        lateOnboardees: members.filter((o) => lateCount(o, today) > 0).length,
      };
      return { team, exact };
    });

  const needSupport = overall === null ? [] : groups.filter(({ exact }) => exact < overall);
  return {
    teams: groups.map(({ team }) => team),
    averageProgress: roundOrNull(overall),
    supportMessages: needSupport.map(({ team }) => supportMessage(team, overall!)),
  };
}

export type MonthArrivals = { month: string; label: string; arrived: number; planned: number };

const monthLabel = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

function shiftMonth(month: string, offset: number): string {
  const [year, m] = month.split("-").map(Number);
  const date = new Date(Date.UTC(year, m - 1 + offset, 1));
  return date.toISOString().slice(0, 7);
}

/** Arrivées par mois, de quatre mois avant le mois en cours au mois prochain ; les arrivées futures sont « prévues ». */
export function arrivalsByMonth(onboardings: readonly AdminOnboarding[], today: IsoDate): MonthArrivals[] {
  const current = today.slice(0, 7);
  return [-4, -3, -2, -1, 0, 1].map((offset) => {
    const month = shiftMonth(current, offset);
    const arrivals = onboardings.flatMap((o) => (o.arrivalDate?.startsWith(month) ? [o.arrivalDate] : []));
    const planned = arrivals.filter((date) => date > today).length;
    return {
      month,
      label: monthLabel.format(new Date(`${month}-01T00:00:00Z`)),
      arrived: arrivals.length - planned,
      planned,
    };
  });
}

export type MissionBreakdown = {
  total: number;
  done: number;
  inProgress: number;
  late: number;
  teamDonePercent: number | null;
  personalDonePercent: number | null;
};

function donePercent(missions: readonly AdminMission[], kind: MissionKind): number | null {
  const ofKind = missions.filter((m) => m.kind === kind);
  return percent(ofKind.filter((m) => m.status === "done").length, ofKind.length);
}

export function missionStatusBreakdown(
  onboardings: readonly AdminOnboarding[],
  period: AdminPeriod,
  today: IsoDate,
): MissionBreakdown {
  const missions = periodMissions(onboardings, period, today);
  const done = missions.filter((m) => m.status === "done").length;
  const late = missions.filter((m) => isLate(m, today)).length;
  return {
    total: missions.length,
    done,
    inProgress: missions.length - done - late,
    late,
    teamDonePercent: donePercent(missions, "team"),
    personalDonePercent: donePercent(missions, "personal"),
  };
}

// ── À surveiller ───────────────────────────────────────────────────────────

export type WatchlistRow = {
  id: string;
  name: string;
  teamName: string | null;
  managerName: string | null;
  progress: number;
  lateMissions: number;
  health: Exclude<OnboardingHealth, "on_track">;
};

/** Parcours en retard ou bloqués, du plus de missions en retard au moins. */
export function watchlist(onboardings: readonly AdminOnboarding[], today: IsoDate): WatchlistRow[] {
  return onboardings
    .filter(isActive)
    .flatMap((o) => {
      const health = healthOf(o, today);
      if (health === "on_track") return [];
      return [
        {
          id: o.id,
          name: o.name,
          teamName: o.teamName,
          managerName: o.managerName,
          progress: journeyProgress(o.missions).percent,
          lateMissions: lateCount(o, today),
          health,
        },
      ];
    })
    .sort((a, b) => b.lateMissions - a.lateMissions || a.name.localeCompare(b.name, "fr"));
}

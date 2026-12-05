import type { MissionStatus, OnboardingStatus } from "@/db/schema";
import { addDays, currentStage, isLate, journeyProgress, objectiveReached, onboardingHealth, type IsoDate } from "@/lib/domain";

export type DashboardMission = {
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  objectiveId: string | null;
  stageId: string | null;
};

export type DashboardStage = { id: string; title: string; position: number };

export type DashboardOnboarding = {
  id: string;
  name: string;
  jobTitle: string | null;
  arrivalDate: IsoDate | null;
  status: OnboardingStatus;
  activatedAt: Date | null;
  stages: readonly DashboardStage[];
  missions: readonly DashboardMission[];
};

export type OnboardeeStatus =
  | "invited"
  | "profile_validated"
  | "generating"
  | "draft_ready"
  | "on_track"
  | "late"
  | "blocked"
  | "completed";

export type MissionCounts = { done: number; inProgress: number; late: number };

export type OnboardeeRow = {
  id: string;
  name: string;
  jobTitle: string | null;
  arrivalDate: IsoDate | null;
  status: OnboardeeStatus;
  stageTitle: string | null;
  progress: number | null;
  missions: MissionCounts | null;
};

export type DashboardKpis = {
  active: number;
  missionsDone: number;
  missionsTotal: number;
  inProgress: number;
  late: number;
};

export type ObjectiveProgress = { id: string; title: string; reached: number; total: number };

const ACTIVE_STATUSES: readonly OnboardeeStatus[] = ["on_track", "late", "blocked"];

/** Ordre du tableau : ce qui demande une action du manager d'abord. */
const URGENCY: Record<OnboardeeStatus, number> = {
  draft_ready: 0,
  blocked: 1,
  late: 2,
  on_track: 3,
  generating: 4,
  profile_validated: 5,
  invited: 6,
  completed: 7,
};

export function isActiveStatus(status: OnboardeeStatus): boolean {
  return ACTIVE_STATUSES.includes(status);
}

export function onboardeeStatus(onboarding: DashboardOnboarding, today: IsoDate): OnboardeeStatus {
  if (onboarding.status !== "active") return onboarding.status;
  return onboardingHealth(onboarding.missions, today, { referenceDate: onboarding.activatedAt });
}

function missionCounts(missions: readonly DashboardMission[], today: IsoDate): MissionCounts {
  const done = missions.filter((m) => m.status === "done").length;
  const late = missions.filter((m) => isLate(m, today)).length;
  return { done, inProgress: missions.length - done - late, late };
}

function currentStageTitle(onboarding: DashboardOnboarding): string | null {
  const stages = onboarding.stages.map((stage) => ({
    ...stage,
    missions: onboarding.missions.filter((m) => m.stageId === stage.id),
  }));
  return currentStage(stages)?.title ?? null;
}

export function toOnboardeeRow(onboarding: DashboardOnboarding, today: IsoDate): OnboardeeRow {
  const status = onboardeeStatus(onboarding, today);
  const active = isActiveStatus(status);
  return {
    id: onboarding.id,
    name: onboarding.name,
    jobTitle: onboarding.jobTitle,
    arrivalDate: onboarding.arrivalDate,
    status,
    stageTitle: active ? currentStageTitle(onboarding) : null,
    progress: active ? journeyProgress(onboarding.missions).percent : null,
    missions: active ? missionCounts(onboarding.missions, today) : null,
  };
}

export function sortByUrgency(rows: readonly OnboardeeRow[]): OnboardeeRow[] {
  return [...rows].sort((a, b) => URGENCY[a.status] - URGENCY[b.status]);
}

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

export function filterByName(rows: readonly OnboardeeRow[], query: string): OnboardeeRow[] {
  const needle = normalize(query);
  return rows.filter((row) => normalize(row.name).includes(needle));
}

export function dashboardKpis(rows: readonly OnboardeeRow[]): DashboardKpis {
  const kpis: DashboardKpis = { active: 0, missionsDone: 0, missionsTotal: 0, inProgress: 0, late: 0 };
  for (const { status, missions } of rows) {
    if (!isActiveStatus(status) || missions === null) continue;
    kpis.active += 1;
    kpis.missionsDone += missions.done;
    kpis.missionsTotal += missions.done + missions.inProgress + missions.late;
    kpis.inProgress += missions.inProgress;
    kpis.late += missions.late;
  }
  return kpis;
}

/** Pour chaque objectif d'équipe : nombre d'onboardés actifs l'ayant atteint, sur le nombre d'actifs. */
export function teamObjectivesProgress(
  objectives: readonly { id: string; title: string }[],
  onboardings: readonly DashboardOnboarding[],
): ObjectiveProgress[] {
  const active = onboardings.filter((o) => o.status === "active");
  return objectives.map(({ id, title }) => ({
    id,
    title,
    reached: active.filter((o) => objectiveReached({ id }, o.missions)).length,
    total: active.length,
  }));
}

const weekFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });

/** « 7 onboardés dans l'équipe Produit · semaine du 30 novembre » */
export function dashboardSubtitle(count: number, teamName: string | null, today: IsoDate): string {
  const people = `${count} ${count > 1 ? "onboardés" : "onboardé"}`;
  const team = teamName ? ` dans l'équipe ${teamName}` : "";
  const week = weekFormat.format(new Date(`${weekStartOf(today)}T00:00:00Z`));
  return `${people}${team} · semaine du ${week}`;
}

/** Lundi de la semaine du jour donné. */
export function weekStartOf(day: IsoDate): IsoDate {
  const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
  return addDays(day, -((weekday + 6) % 7));
}

import type { Stage } from "@/components/vb/stage-stepper";
import type { Status } from "@/components/vb/status-pill";
import type { MissionStatus, OnboardingStatus, StagePeriod } from "@/db/schema";
import {
  currentStage,
  daysBetween,
  isLate,
  lateWorkingDays,
  missionDisplayStatus,
  ONBOARDING_HEALTH_LABELS,
  ONBOARDING_STATUS_LABELS,
  onboardingHealth,
  PERIOD_LABELS,
  toIsoDate,
  workingDaysBetween,
  type IsoDate,
  type MissionDisplayStatus,
  type OnboardingHealth,
} from "@/lib/domain";

/** Objectif de durée d'un parcours (onboarding en 45 jours). */
export const JOURNEY_TARGET_DAYS = 45;
/** Même seuil que la santé « bloqué » : 5 jours ouvrés sans terminer aucune mission. */
const BLOCKED_WORKING_DAYS = 5;

export type FicheFeedback = { useful: boolean; comment: string | null };

export type FicheMission = {
  id: string;
  title: string;
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  feedback: FicheFeedback | null;
};

export type FicheStage = {
  id: string;
  title: string;
  period: StagePeriod;
  position: number;
  missions: FicheMission[];
};

export function plural(n: number, word: string): string {
  return `${n} ${word}${n > 1 ? "s" : ""}`;
}

function ordered(stages: readonly FicheStage[]): FicheStage[] {
  return [...stages].sort((a, b) => a.position - b.position);
}

function allDone(stage: FicheStage): boolean {
  return stage.missions.length > 0 && stage.missions.every((m) => m.status === "done");
}

/** Étapes pour `StageStepper` : terminées, l'étape en cours (avec son avancement), puis à venir. */
export function stageSteps(stages: readonly FicheStage[]): Stage[] {
  const sorted = ordered(stages);
  const current = currentStage(sorted);
  const currentIndex = current ? sorted.indexOf(current) : sorted.length;
  return sorted.map((stage, index) => {
    const base = { period: PERIOD_LABELS[stage.period], title: stage.title };
    const emptyAndPast = stage.missions.length === 0 && index < currentIndex;
    if (allDone(stage) || emptyAndPast) return { ...base, state: "done", detail: "Terminé" };
    if (stage === current) {
      const done = stage.missions.filter((m) => m.status === "done").length;
      return { ...base, state: "current", detail: `En cours · ${done} ${done > 1 ? "missions" : "mission"} sur ${stage.missions.length}` };
    }
    const detail = stage.missions.length > 0 ? plural(stage.missions.length, "mission") : "À venir";
    return { ...base, state: "upcoming", detail };
  });
}

const PILL_BY_DISPLAY: Record<MissionDisplayStatus, Status> = {
  done: "done",
  submitted: "pending",
  returned: "returned",
  late: "late",
  in_progress: "progress",
  todo: "todo",
};

export function missionPill(mission: FicheMission, options: { stageIsCurrent: boolean; today: IsoDate }): Status {
  return PILL_BY_DISPLAY[missionDisplayStatus(mission, options)];
}

/**
 * Mission à rappeler à l'onboardé : la plus en retard, sinon la prochaine échéance.
 * Une mission déposée attend le manager : on ne relance pas l'onboardé dessus.
 */
export function remindTarget(missions: readonly FicheMission[], today: IsoDate): FicheMission | null {
  const open = missions.filter((m) => m.status === "todo" || m.status === "returned");
  const byUrgency = [...open].sort((a, b) => {
    const late = lateWorkingDays(b, today) - lateWorkingDays(a, today);
    if (late !== 0) return late;
    return (a.dueDate ?? "9999-12-31").localeCompare(b.dueDate ?? "9999-12-31");
  });
  return byUrgency[0] ?? null;
}

export type OnboardeeComment = { missionTitle: string; useful: boolean; comment: string };

/** Commentaires laissés par l'onboardé sur ses missions, dans l'ordre du parcours. */
export function onboardeeComments(stages: readonly FicheStage[]): OnboardeeComment[] {
  return ordered(stages).flatMap((stage) =>
    stage.missions.flatMap((m) =>
      m.feedback?.comment ? [{ missionTitle: m.title, useful: m.feedback.useful, comment: m.feedback.comment }] : [],
    ),
  );
}

export type JourneyAnalysis = {
  wentWell: {
    usefulMissions: { title: string; comment: string | null }[];
    stagesOnTime: string[];
  };
  harder: {
    lateStages: { title: string; lateMissions: number; maxLateDays: number }[];
    blockedPeriods: { from: IsoDate; to: IsoDate; workingDays: number }[];
    notUsefulMissions: { title: string; comment: string | null }[];
  };
  duration: { days: number; targetDays: number; gapDays: number } | null;
};

/** Jours ouvrés de retard d'une mission terminée après son échéance (0 si à l'heure). */
function completionDelay(mission: FicheMission): number {
  if (mission.completedAt === null) return 0;
  return lateWorkingDays({ status: "todo", dueDate: mission.dueDate }, toIsoDate(mission.completedAt));
}

function lateStages(stages: readonly FicheStage[]): JourneyAnalysis["harder"]["lateStages"] {
  return stages.flatMap((stage) => {
    const delays = stage.missions.map(completionDelay).filter((days) => days > 0);
    if (delays.length === 0) return [];
    return [{ title: stage.title, lateMissions: delays.length, maxLateDays: Math.max(...delays) }];
  });
}

/** Intervalles d'au moins 5 jours ouvrés entre deux missions terminées. */
function blockedPeriods(missions: readonly FicheMission[]): JourneyAnalysis["harder"]["blockedPeriods"] {
  const days = [...new Set(missions.filter((m) => m.completedAt !== null).map((m) => toIsoDate(m.completedAt!)))].sort();
  return days.slice(1).flatMap((to, i) => {
    const from = days[i];
    const workingDays = workingDaysBetween(from, to);
    return workingDays >= BLOCKED_WORKING_DAYS ? [{ from, to, workingDays }] : [];
  });
}

function withFeedback(missions: readonly FicheMission[], useful: boolean) {
  return missions
    .filter((m) => m.feedback?.useful === useful)
    .map((m) => ({ title: m.title, comment: m.feedback!.comment }));
}

/** Analyse d'un parcours terminé, calculée sans IA à partir des dates et des retours. */
export function journeyAnalysis(input: {
  stages: readonly FicheStage[];
  arrivalDate: IsoDate | null;
  completedAt: Date | null;
}): JourneyAnalysis {
  const stages = ordered(input.stages);
  const missions = stages.flatMap((s) => s.missions);
  const days =
    input.arrivalDate && input.completedAt ? daysBetween(input.arrivalDate, toIsoDate(input.completedAt)) : null;

  return {
    wentWell: {
      usefulMissions: withFeedback(missions, true),
      stagesOnTime: stages.filter((s) => allDone(s) && s.missions.every((m) => completionDelay(m) === 0)).map((s) => s.title),
    },
    harder: {
      lateStages: lateStages(stages),
      blockedPeriods: blockedPeriods(missions),
      notUsefulMissions: withFeedback(missions, false),
    },
    duration: days === null ? null : { days, targetDays: JOURNEY_TARGET_DAYS, gapDays: days - JOURNEY_TARGET_DAYS },
  };
}

/** Missions en retard aujourd'hui (pour l'en-tête). */
export function lateCount(missions: readonly FicheMission[], today: IsoDate): number {
  return missions.filter((m) => isLate(m, today)).length;
}

/** L'admin voit toutes les fiches ; un manager, seulement celles de ses onboardés. */
export function canViewFiche(actor: { id: string; role: string }, managerUserId: string | null): boolean {
  return actor.role === "admin" || (actor.role === "manager" && managerUserId === actor.id);
}

/** « 60 jours, soit 15 de plus que l'objectif de 45 jours. » */
export function durationSentence(duration: NonNullable<JourneyAnalysis["duration"]>): string {
  const total = plural(duration.days, "jour");
  if (duration.gapDays === 0) return `${total}, pile dans l'objectif.`;
  const direction = duration.gapDays > 0 ? "de plus" : "de moins";
  return `${total}, soit ${Math.abs(duration.gapDays)} ${direction} que l'objectif de ${duration.targetDays} jours.`;
}

const HEALTH_PILL: Record<OnboardingHealth, Status> = { on_track: "done", late: "late", blocked: "returned" };

/** Pastille de l'en-tête : santé d'un parcours actif, sinon le statut du parcours. */
export function headerStatus(
  fiche: { status: OnboardingStatus; missions: readonly FicheMission[]; activatedAt: Date | null },
  today: IsoDate,
): { pill: Status; label: string } {
  if (fiche.status === "completed") return { pill: "done", label: "Parcours terminé" };
  if (fiche.status !== "active") return { pill: "todo", label: ONBOARDING_STATUS_LABELS[fiche.status] };
  const health = onboardingHealth(fiche.missions, today, { referenceDate: fiche.activatedAt });
  return { pill: HEALTH_PILL[health], label: ONBOARDING_HEALTH_LABELS[health] };
}

const shortDay = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

/** « 30 nov. », « 16 sept. » pour un jour `YYYY-MM-DD`. */
export function formatDay(day: IsoDate): string {
  return shortDay.format(new Date(`${day}T12:00:00Z`));
}

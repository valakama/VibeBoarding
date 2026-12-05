import type { Stage } from "@/components/vb/stage-stepper";
import type { Status } from "@/components/vb/status-pill";
import type {
  MissionKind,
  MissionStatus,
  OnboardingStatus,
  SourceProvider,
  StagePeriod,
  ValidationType,
} from "@/db/schema";
import {
  canSelfComplete,
  canSubmitDeliverable,
  currentStage,
  dayNumber,
  formatDayNumber,
  isLate,
  journeyProgress,
  MISSION_KIND_LABELS,
  missionDisplayStatus,
  nextRecommendedMission,
  periodLabel,
  prerequisiteWarnings,
  SOURCE_PROVIDER_LABELS,
  stageStatus,
  type IsoDate,
  type MissionDisplayStatus,
  type PrerequisiteLink,
  type StageStatus,
} from "@/lib/domain";

export type AccueilStageInput = {
  id: string;
  period: StagePeriod;
  title: string;
  position: number;
};

export type AccueilSourceInput = {
  id: string;
  provider: SourceProvider;
  title: string;
};

export type AccueilMissionInput = {
  id: string;
  stageId: string | null;
  position: number;
  title: string;
  kind: MissionKind;
  validationType: ValidationType;
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  sources: AccueilSourceInput[];
};

export type AccueilHeaderViewModel = {
  eyebrow: string | null;
  title: string;
  subtitle: string;
};

export type NextRecommendedMissionSummary = {
  id: string;
  title: string;
  periodLabel: string | null;
  displayStatus: MissionDisplayStatus;
};

export type ParcoursViewModel = {
  percent: number;
  done: number;
  total: number;
  doneLabel: string;
  aiCaption: string;
  stages: Stage[];
  nextMission: NextRecommendedMissionSummary | null;
};

export type MissionTab = "all" | "personal" | "team";

export type AccueilMissionItem = {
  id: string;
  title: string;
  kind: MissionKind;
  kindLabel: string;
  validationType: ValidationType;
  status: MissionStatus;
  displayStatus: MissionDisplayStatus;
  pillStatus: Status;
  canToggleSelf: boolean;
  needsDeliverable: boolean;
  dueLabel: string | null;
  sources: { id: string; label: string; href: string }[];
  prerequisiteWarnings: string[];
};

const DISPLAY_TO_PILL: Record<MissionDisplayStatus, Status> = {
  done: "done",
  submitted: "pending",
  returned: "returned",
  late: "late",
  in_progress: "progress",
  todo: "todo",
};

const STAGE_TO_STEPPER: Record<StageStatus, Stage["state"]> = {
  done: "done",
  in_progress: "current",
  todo: "upcoming",
};

const SHORT_DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

const WEEKDAY_DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "Europe/Paris",
});

function parseIsoDate(date: IsoDate): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

function formatDueLabel(mission: AccueilMissionInput, today: IsoDate): string | null {
  if (mission.status === "done" && mission.completedAt) {
    return `Terminée le ${SHORT_DATE_FMT.format(mission.completedAt)}`;
  }
  if (!mission.dueDate) return null;
  const date = parseIsoDate(mission.dueDate);
  if (isLate({ status: mission.status, dueDate: mission.dueDate }, today)) {
    return `Prévue le ${SHORT_DATE_FMT.format(date)}`;
  }
  return `Échéance ${WEEKDAY_DATE_FMT.format(date)}`;
}

/** Retourne vrai si l'utilisateur ne doit pas encore accéder à `/accueil`. */
export function shouldRedirectFromAccueil(status: OnboardingStatus | null | undefined): boolean {
  return status !== "active" && status !== "completed";
}

/** Construit les libellés de l'en-tête d'accueil. */
export function buildHeaderViewModel(input: {
  firstName: string;
  companyName: string;
  arrivalDate: IsoDate | null;
  today: IsoDate;
  jobTitle: string | null;
  teamName: string | null;
  managerName: string | null;
}): AccueilHeaderViewModel {
  const eyebrow = input.arrivalDate
    ? `${formatDayNumber(dayNumber(input.arrivalDate, input.today))} de ton intégration chez ${input.companyName}`
    : null;
  const parts = [
    input.jobTitle,
    input.teamName ? `Équipe ${input.teamName}` : null,
    input.managerName ? `Manager : ${input.managerName}` : null,
  ].filter(Boolean);
  return {
    eyebrow,
    title: `Bonjour ${input.firstName}`,
    subtitle: parts.join(" · "),
  };
}

function orderStagesAndMissions(
  stages: readonly AccueilStageInput[],
  missions: readonly AccueilMissionInput[],
) {
  const orderedStages = [...stages].sort((a, b) => a.position - b.position);
  const stagePos = new Map(orderedStages.map((s) => [s.id, s.position]));
  const orderedMissions = [...missions].sort((a, b) => {
    const posA = a.stageId ? (stagePos.get(a.stageId) ?? 999) : 999;
    const posB = b.stageId ? (stagePos.get(b.stageId) ?? 999) : 999;
    return posA !== posB ? posA - posB : a.position - b.position;
  });
  return { orderedStages, orderedMissions };
}

function toStepperStage(
  stage: AccueilStageInput,
  missions: readonly AccueilMissionInput[],
  currentPos: number | null,
): Stage {
  const isCurrent = currentPos !== null && stage.position === currentPos;
  const isPast = currentPos !== null && stage.position < currentPos;
  const state = STAGE_TO_STEPPER[stageStatus({ missions }, { isCurrent, isPast })];
  const base: Stage = { period: periodLabel(stage.period), title: stage.title, state };
  if (state !== "current") return base;
  const doneCount = missions.filter((m) => m.status === "done").length;
  const unit = doneCount > 1 ? "missions" : "mission";
  return { ...base, detail: `En cours · ${doneCount} ${unit} sur ${missions.length}` };
}

/** Construit les données du bloc « Ton parcours d'intégration ». */
export function buildParcoursViewModel(input: {
  companyName: string;
  stages: readonly AccueilStageInput[];
  missions: readonly AccueilMissionInput[];
  prerequisites: readonly PrerequisiteLink[];
}): ParcoursViewModel {
  const { orderedStages, orderedMissions } = orderStagesAndMissions(input.stages, input.missions);
  const progress = journeyProgress(orderedMissions);
  const stagesWithMissions = orderedStages.map((stage) => ({
    stage,
    position: stage.position,
    missions: orderedMissions.filter((m) => m.stageId === stage.id),
  }));
  const current = currentStage(stagesWithMissions);
  const currentPos = current?.position ?? null;
  const stepperStages = stagesWithMissions.map((item) =>
    toStepperStage(item.stage, item.missions, currentPos),
  );
  const next = nextRecommendedMission(orderedMissions, input.prerequisites);
  const stageById = new Map(orderedStages.map((s) => [s.id, s]));
  const nextStage = next?.stageId ? stageById.get(next.stageId) : undefined;
  const unit = progress.done > 1 ? "missions terminées" : "mission terminée";

  return {
    percent: progress.percent,
    done: progress.done,
    total: progress.total,
    doneLabel: `${progress.done} ${unit} sur ${progress.total}`,
    aiCaption: `Généré par l'IA à partir de ton profil et du contexte ${input.companyName}`,
    stages: stepperStages,
    nextMission: next
      ? {
          id: next.id,
          title: next.title,
          periodLabel: nextStage ? periodLabel(nextStage.period) : null,
          displayStatus: next.status === "returned" ? "returned" : "in_progress",
        }
      : null,
  };
}

function toMissionItem(
  m: AccueilMissionInput,
  ctx: {
    orderedMissions: readonly AccueilMissionInput[];
    prerequisites: readonly PrerequisiteLink[];
    currentStageId: string | null;
    teamName: string | null;
    today: IsoDate;
  },
): AccueilMissionItem {
  const displayStatus = missionDisplayStatus(
    { status: m.status, dueDate: m.dueDate },
    { stageIsCurrent: m.stageId === ctx.currentStageId, today: ctx.today },
  );
  const warnings =
    m.status === "done"
      ? []
      : prerequisiteWarnings(m, ctx.orderedMissions, ctx.prerequisites).map(
          (w) => `Fortement recommandé : fais d'abord « ${w.prerequisite.title} »`,
        );
  return {
    id: m.id,
    title: m.title,
    kind: m.kind,
    kindLabel:
      m.kind === "team" && ctx.teamName ? `Équipe ${ctx.teamName}` : MISSION_KIND_LABELS[m.kind],
    validationType: m.validationType,
    status: m.status,
    displayStatus,
    pillStatus: DISPLAY_TO_PILL[displayStatus],
    canToggleSelf:
      canSelfComplete({ validationType: m.validationType, status: m.status }) ||
      (m.validationType === "self" && m.status === "done"),
    needsDeliverable: canSubmitDeliverable({
      validationType: m.validationType,
      status: m.status,
    }),
    dueLabel: formatDueLabel(m, ctx.today),
    sources: m.sources.map((s) => ({
      id: s.id,
      label: `${SOURCE_PROVIDER_LABELS[s.provider]} · ${s.title}`,
      href: "/wiki",
    })),
    prerequisiteWarnings: warnings,
  };
}

/** Construit la liste enrichie des missions pour `MissionsCard`. */
export function buildMissionItems(input: {
  missions: readonly AccueilMissionInput[];
  stages: readonly AccueilStageInput[];
  prerequisites: readonly PrerequisiteLink[];
  teamName: string | null;
  today: IsoDate;
}): AccueilMissionItem[] {
  const { orderedStages, orderedMissions } = orderStagesAndMissions(input.stages, input.missions);
  const stagesWithMissions = orderedStages.map((s) => ({
    id: s.id,
    position: s.position,
    missions: orderedMissions.filter((m) => m.stageId === s.id),
  }));
  const currentStageId = currentStage(stagesWithMissions)?.id ?? null;

  return orderedMissions.map((m) =>
    toMissionItem(m, {
      orderedMissions,
      prerequisites: input.prerequisites,
      currentStageId,
      teamName: input.teamName,
      today: input.today,
    }),
  );
}

/** Filtre les missions selon l'onglet actif. */
export function filterMissions(
  items: readonly AccueilMissionItem[],
  tab: MissionTab,
): AccueilMissionItem[] {
  if (tab === "personal") return items.filter((m) => m.kind === "personal");
  if (tab === "team") return items.filter((m) => m.kind === "team");
  return [...items];
}

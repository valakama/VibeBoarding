import type { Stage } from "@/components/vb/stage-stepper";
import type { Status } from "@/components/vb/status-pill";
import type {
  MissionKind,
  MissionStatus,
  ObjectiveKind,
  StagePeriod,
  ValidationType,
} from "@/db/schema";
import {
  currentStage,
  isLate,
  journeyProgress,
  MISSION_KIND_LABELS,
  missionDisplayStatus,
  OBJECTIVE_KIND_LABELS,
  objectiveReached,
  periodLabel,
  stageStatus,
  TIME_ZONE,
  type IsoDate,
  type MissionDisplayStatus,
  type StageStatus,
} from "@/lib/domain";

export {
  buildMissionDetailViewModel,
  validateDeliverableInput,
  type DeliverableValidation,
  type MissionDetailInput,
  type MissionDetailViewModel,
} from "./detail-model";

export type ParcoursStageInput = {
  id: string;
  period: StagePeriod;
  title: string;
  objective: string | null;
  position: number;
};

export type ParcoursTag = { id: string; label: string };

export type ParcoursObjectiveInput = {
  id: string;
  kind: ObjectiveKind;
  title: string;
};

export type ParcoursMissionInput = {
  id: string;
  stageId: string | null;
  position: number;
  title: string;
  kind: MissionKind;
  validationType: ValidationType;
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  objectiveId: string | null;
  tags: ParcoursTag[];
};

export type ParcoursMissionItem = {
  id: string;
  title: string;
  kind: MissionKind;
  kindLabel: string;
  validationType: ValidationType;
  status: MissionStatus;
  displayStatus: MissionDisplayStatus;
  pillStatus: Status;
  dueLabel: string | null;
  tags: ParcoursTag[];
};

export type ParcoursStageItem = {
  id: string;
  periodLabel: string;
  title: string;
  objective: string | null;
  state: Stage["state"];
  done: number;
  total: number;
  missions: ParcoursMissionItem[];
};

export type ParcoursObjectiveItem = {
  id: string;
  kind: ObjectiveKind;
  kindLabel: string;
  title: string;
  done: number;
  total: number;
  percent: number;
  reached: boolean;
};

export type ParcoursPageViewModel = {
  progress: { done: number; total: number; percent: number };
  objectives: ParcoursObjectiveItem[];
  stages: ParcoursStageItem[];
  tags: ParcoursTag[];
};

export type ParcoursFilters = {
  kind: "all" | MissionKind;
  tagId: "all" | string;
  status: "all" | MissionDisplayStatus;
};

export const DISPLAY_TO_PILL: Record<MissionDisplayStatus, Status> = {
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
  timeZone: TIME_ZONE,
});

export const EVENT_DATE_FMT = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TIME_ZONE,
});

function parseIsoDate(date: IsoDate): Date {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
}

export function formatDueLabel(
  mission: { status: MissionStatus; dueDate: IsoDate | null; completedAt: Date | null },
  today: IsoDate,
): string | null {
  if (mission.status === "done" && mission.completedAt) {
    return `Terminée le ${SHORT_DATE_FMT.format(mission.completedAt)}`;
  }
  if (!mission.dueDate) return null;
  const date = parseIsoDate(mission.dueDate);
  return isLate({ status: mission.status, dueDate: mission.dueDate }, today)
    ? `Prévue le ${SHORT_DATE_FMT.format(date)}`
    : `Échéance ${EVENT_DATE_FMT.format(date)}`;
}

function toObjectiveItem(
  obj: ParcoursObjectiveInput,
  missions: readonly ParcoursMissionInput[],
): ParcoursObjectiveItem {
  const linked = missions.filter((m) => m.objectiveId === obj.id);
  const done = linked.filter((m) => m.status === "done").length;
  const total = linked.length;
  return {
    id: obj.id,
    kind: obj.kind,
    kindLabel: OBJECTIVE_KIND_LABELS[obj.kind],
    title: obj.title,
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    reached: objectiveReached(obj, missions),
  };
}

function toParcoursStageItem(
  stage: ParcoursStageInput,
  missions: readonly ParcoursMissionInput[],
  ctx: { currentPos: number | null; teamName: string | null; today: IsoDate },
): ParcoursStageItem {
  const isCurrent = ctx.currentPos !== null && stage.position === ctx.currentPos;
  const isPast = ctx.currentPos !== null && stage.position < ctx.currentPos;
  const state = STAGE_TO_STEPPER[stageStatus({ missions }, { isCurrent, isPast })];
  const sorted = [...missions].sort((a, b) => a.position - b.position);

  return {
    id: stage.id,
    periodLabel: periodLabel(stage.period),
    title: stage.title,
    objective: stage.objective,
    state,
    done: sorted.filter((m) => m.status === "done").length,
    total: sorted.length,
    missions: sorted.map((m) => {
      const displayStatus = missionDisplayStatus(
        { status: m.status, dueDate: m.dueDate },
        { stageIsCurrent: isCurrent, today: ctx.today },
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
        dueLabel: formatDueLabel(m, ctx.today),
        tags: m.tags,
      };
    }),
  };
}

/** Construit les données de la page `/parcours`. */
export function buildParcoursPageViewModel(input: {
  stages: readonly ParcoursStageInput[];
  missions: readonly ParcoursMissionInput[];
  objectives: readonly ParcoursObjectiveInput[];
  teamName: string | null;
  today: IsoDate;
}): ParcoursPageViewModel {
  const orderedStages = [...input.stages].sort((a, b) => a.position - b.position);
  const stagesWithMissions = orderedStages.map((stage) => ({
    stage,
    position: stage.position,
    missions: input.missions.filter((m) => m.stageId === stage.id),
  }));
  const currentPos = currentStage(stagesWithMissions)?.position ?? null;
  const tagMap = new Map<string, ParcoursTag>();
  for (const m of input.missions) {
    for (const tag of m.tags) tagMap.set(tag.id, tag);
  }

  return {
    progress: journeyProgress(input.missions),
    objectives: input.objectives.map((o) => toObjectiveItem(o, input.missions)),
    stages: stagesWithMissions.map((s) =>
      toParcoursStageItem(s.stage, s.missions, {
        currentPos,
        teamName: input.teamName,
        today: input.today,
      }),
    ),
    tags: [...tagMap.values()].sort((a, b) => a.label.localeCompare(b.label)),
  };
}

/** Filtre les missions du parcours selon type, tag et statut. */
export function filterParcoursMissions(
  missions: readonly ParcoursMissionItem[],
  filters: ParcoursFilters,
): ParcoursMissionItem[] {
  return missions.filter((m) => {
    if (filters.kind !== "all" && m.kind !== filters.kind) return false;
    if (filters.tagId !== "all" && !m.tags.some((t) => t.id === filters.tagId)) return false;
    if (filters.status !== "all" && m.displayStatus !== filters.status) return false;
    return true;
  });
}

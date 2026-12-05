import type { Status } from "@/components/vb/status-pill";
import type { MissionStatus, SourceProvider, ValidationType } from "@/db/schema";
import {
  canSelfComplete,
  canSubmitDeliverable,
  currentStage,
  MISSION_KIND_LABELS,
  missionDisplayStatus,
  periodLabel,
  prerequisiteWarnings,
  SOURCE_PROVIDER_LABELS,
  TIME_ZONE,
  VALIDATION_TYPE_LABELS,
  type IsoDate,
  type MissionDisplayStatus,
  type PrerequisiteLink,
} from "@/lib/domain";

import {
  DISPLAY_TO_PILL,
  EVENT_DATE_FMT,
  formatDueLabel,
  type ParcoursMissionInput,
  type ParcoursStageInput,
  type ParcoursTag,
} from "./model";

export type MissionDetailInput = {
  id: string;
  stageId: string | null;
  title: string;
  description: string | null;
  why: string | null;
  kind: "personal" | "team";
  validationType: ValidationType;
  status: MissionStatus;
  dueDate: IsoDate | null;
  completedAt: Date | null;
  deliverableUrl: string | null;
  deliverableNote: string | null;
  managerComment: string | null;
  objectiveTitle: string | null;
  tags: ParcoursTag[];
  referent: {
    id: string;
    fullName: string;
    jobTitle: string | null;
    email: string | null;
    contactTopics: string[];
  } | null;
  sources: {
    id: string;
    provider: SourceProvider;
    title: string;
    content: string | null;
    isReference: boolean;
  }[];
  calendarEvents: {
    id: string;
    title: string;
    startsAt: Date;
    endsAt: Date;
    location: string | null;
  }[];
};

export type MissionDetailViewModel = {
  id: string;
  title: string;
  description: string | null;
  why: string | null;
  kindLabel: string;
  validationLabel: string;
  objectiveTitle: string | null;
  stageLabel: string | null;
  tags: ParcoursTag[];
  dueLabel: string | null;
  status: MissionStatus;
  displayStatus: MissionDisplayStatus;
  pillStatus: Status;
  canToggleSelf: boolean;
  canSubmit: boolean;
  canGiveFeedback: boolean;
  deliverableUrl: string | null;
  deliverableNote: string | null;
  managerComment: string | null;
  referent: {
    fullName: string;
    jobTitle: string | null;
    email: string | null;
    topicsLabel: string | null;
  } | null;
  sources: {
    id: string;
    label: string;
    title: string;
    providerLabel: string;
    content: string | null;
    isReference: boolean;
  }[];
  prerequisites: { id: string; title: string; message: string }[];
  events: { id: string; title: string; when: string; location: string | null }[];
  feedback: { useful: boolean; comment: string | null } | null;
};

const TIME_FMT = new Intl.DateTimeFormat("fr-FR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

function mapReferent(referent: MissionDetailInput["referent"]) {
  if (!referent) return null;
  return {
    fullName: referent.fullName,
    jobTitle: referent.jobTitle,
    email: referent.email,
    topicsLabel: referent.contactTopics.length > 0 ? referent.contactTopics.join(", ") : null,
  };
}

function mapPrerequisites(
  mission: MissionDetailInput,
  allMissions: readonly ParcoursMissionInput[],
  prerequisites: readonly PrerequisiteLink[],
) {
  if (mission.status === "done") return [];
  return prerequisiteWarnings({ id: mission.id }, allMissions, prerequisites).map((w) => ({
    id: w.prerequisite.id,
    title: w.prerequisite.title,
    message: w.message,
  }));
}

function resolveCurrentStageId(
  stages: readonly ParcoursStageInput[],
  allMissions: readonly ParcoursMissionInput[],
): string | null {
  const ordered = [...stages].sort((a, b) => a.position - b.position);
  return (
    currentStage(
      ordered.map((s) => ({
        id: s.id,
        position: s.position,
        missions: allMissions.filter((m) => m.stageId === s.id),
      })),
    )?.id ?? null
  );
}

function mapSources(sources: MissionDetailInput["sources"]) {
  return sources.map((s) => ({
    id: s.id,
    label: `${SOURCE_PROVIDER_LABELS[s.provider]} · ${s.title}`,
    title: s.title,
    providerLabel: SOURCE_PROVIDER_LABELS[s.provider],
    content: s.content,
    isReference: s.isReference,
  }));
}

function mapEvents(events: MissionDetailInput["calendarEvents"]) {
  return events.map((e) => ({
    id: e.id,
    title: e.title,
    when: `${EVENT_DATE_FMT.format(e.startsAt)}, ${TIME_FMT.format(e.startsAt)} – ${TIME_FMT.format(e.endsAt)}`,
    location: e.location,
  }));
}

/** Construit les données de `/missions/[id]`. */
export function buildMissionDetailViewModel(input: {
  mission: MissionDetailInput;
  stages: readonly ParcoursStageInput[];
  allMissions: readonly ParcoursMissionInput[];
  prerequisites: readonly PrerequisiteLink[];
  feedback: { useful: boolean; comment: string | null } | null;
  teamName: string | null;
  today: IsoDate;
}): MissionDetailViewModel {
  const { mission } = input;
  const stage = input.stages.find((s) => s.id === mission.stageId);
  const currentStageId = resolveCurrentStageId(input.stages, input.allMissions);
  const displayStatus = missionDisplayStatus(
    { status: mission.status, dueDate: mission.dueDate },
    { stageIsCurrent: mission.stageId === currentStageId, today: input.today },
  );

  return {
    id: mission.id,
    title: mission.title,
    description: mission.description,
    why: mission.why,
    kindLabel:
      mission.kind === "team" && input.teamName
        ? `Équipe ${input.teamName}`
        : MISSION_KIND_LABELS[mission.kind],
    validationLabel: VALIDATION_TYPE_LABELS[mission.validationType],
    objectiveTitle: mission.objectiveTitle,
    stageLabel: stage ? `${periodLabel(stage.period)} · ${stage.title}` : null,
    tags: mission.tags,
    dueLabel: formatDueLabel(mission, input.today),
    status: mission.status,
    displayStatus,
    pillStatus: DISPLAY_TO_PILL[displayStatus],
    canToggleSelf:
      canSelfComplete({ validationType: mission.validationType, status: mission.status }) ||
      (mission.validationType === "self" && mission.status === "done"),
    canSubmit: canSubmitDeliverable({
      validationType: mission.validationType,
      status: mission.status,
    }),
    canGiveFeedback: mission.status === "done" || input.feedback !== null,
    deliverableUrl: mission.deliverableUrl,
    deliverableNote: mission.deliverableNote,
    managerComment: mission.managerComment,
    referent: mapReferent(mission.referent),
    sources: mapSources(mission.sources),
    prerequisites: mapPrerequisites(mission, input.allMissions, input.prerequisites),
    events: mapEvents(mission.calendarEvents),
    feedback: input.feedback,
  };
}

export type DeliverableValidation =
  | { ok: true; url: string; note: string | null }
  | { ok: false; error: string };

/** Valide le formulaire de dépôt de livrable. */
export function validateDeliverableInput(input: {
  url: string;
  note: string;
}): DeliverableValidation {
  const url = input.url.trim();
  if (!url) {
    return { ok: false, error: "Indique le lien vers ton livrable (https://…)." };
  }
  if (!/^https?:\/\/\S+$/i.test(url)) {
    return { ok: false, error: "Le lien doit commencer par http:// ou https://." };
  }
  const note = input.note.trim();
  return { ok: true, url, note: note.length > 0 ? note : null };
}

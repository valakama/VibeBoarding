import type { MissionKind, StagePeriod, ValidationType } from "@/db/schema";

/** Mission en cours d'édition (état client, envoyé tel quel à l'action serveur). */
export type DraftMission = {
  id: string;
  /** Mission ajoutée par le manager, pas encore en base. */
  isNew?: boolean;
  title: string;
  description: string;
  why: string;
  kind: MissionKind;
  objectiveId: string | null;
  validationType: ValidationType;
  referentPersonId: string | null;
  dueDate: string | null;
  tagIds: string[];
  sourceItemIds: string[];
  prerequisiteIds: string[];
};

export type DraftStage = {
  id: string;
  period: StagePeriod;
  title: string;
  objective: string;
  missions: DraftMission[];
};

export type Draft = {
  buddyPersonId: string | null;
  stages: DraftStage[];
};

export type Option = { id: string; label: string; hint?: string };

/** Listes de choix proposées par les éditeurs (organigramme, objectifs, tags, sources). */
export type DraftOptions = {
  people: Option[];
  objectives: Option[];
  tags: Option[];
  sources: Option[];
};

export type DraftOnboardee = {
  onboardingId: string;
  name: string;
  jobTitle: string | null;
  arrivalDate: string | null;
};

export type DraftActionResult = { ok: true } | { ok: false; error: string };

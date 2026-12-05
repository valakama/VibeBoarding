import type {
  MissionKind,
  MissionStatus,
  ObjectiveKind,
  OnboardingStatus,
  Role,
  SourceItemKind,
  SourceProvider,
  ValidationType,
} from "@/db/schema";

import type { OnboardingHealth, StageStatus } from "./journey";
import type { MissionDisplayStatus } from "./missions";
import { PERIOD_LABELS } from "./periods";

export { PERIOD_LABELS };

export type SourceConnectionStatus = "connected" | "disconnected";
export type OutboxEmailStatus = "logged" | "sent" | "failed";
export type ReminderKind = "onboardee_reminder" | "manager_alert";

export const ROLE_LABELS: Record<Role, string> = {
  onboardee: "Onboardé",
  manager: "Manager",
  admin: "Admin",
};

export const ONBOARDING_STATUS_LABELS: Record<OnboardingStatus, string> = {
  invited: "Invité",
  profile_validated: "Profil validé",
  generating: "Génération en cours",
  draft_ready: "Brouillon prêt",
  active: "Actif",
  completed: "Terminé",
};

export const STAGE_STATUS_LABELS: Record<StageStatus, string> = {
  done: "Terminé",
  in_progress: "En cours",
  todo: "À venir",
};

export const OBJECTIVE_KIND_LABELS: Record<ObjectiveKind, string> = {
  personal: "Personnel",
  team: "Équipe",
};

export const MISSION_KIND_LABELS: Record<MissionKind, string> = {
  personal: "Personnel",
  team: "Équipe",
};

export const VALIDATION_TYPE_LABELS: Record<ValidationType, string> = {
  self: "Auto-validation",
  manager: "Validation manager",
};

export const MISSION_STATUS_LABELS: Record<MissionStatus, string> = {
  todo: "À faire",
  submitted: "À valider",
  returned: "À reprendre",
  done: "Terminée",
};

export const MISSION_DISPLAY_STATUS_LABELS: Record<MissionDisplayStatus, string> = {
  done: "Terminée",
  submitted: "À valider",
  returned: "À reprendre",
  late: "En retard",
  in_progress: "En cours",
  todo: "À venir",
};

export const ONBOARDING_HEALTH_LABELS: Record<OnboardingHealth, string> = {
  on_track: "Dans les temps",
  late: "En retard",
  blocked: "Bloqué",
};

export const SOURCE_PROVIDER_LABELS: Record<SourceProvider, string> = {
  notion: "Notion",
  slack: "Slack",
  drive: "Google Drive",
  calendar: "Google Calendar",
  confluence: "Confluence",
};

export const SOURCE_CONNECTION_STATUS_LABELS: Record<SourceConnectionStatus, string> = {
  connected: "Connecté",
  disconnected: "Non connecté",
};

export const SOURCE_ITEM_KIND_LABELS: Record<SourceItemKind, string> = {
  space: "Espace",
  channel: "Canal",
  folder: "Dossier",
  page: "Page",
  message: "Message",
  file: "Fichier",
};

export const OUTBOX_EMAIL_STATUS_LABELS: Record<OutboxEmailStatus, string> = {
  logged: "Journalisé",
  sent: "Envoyé",
  failed: "Échec",
};

export const REMINDER_KIND_LABELS: Record<ReminderKind, string> = {
  onboardee_reminder: "Relance onboardé",
  manager_alert: "Alerte manager",
};

import { describe, expect, it } from "vitest";

import {
  MISSION_DISPLAY_STATUS_LABELS,
  MISSION_KIND_LABELS,
  MISSION_STATUS_LABELS,
  OBJECTIVE_KIND_LABELS,
  ONBOARDING_HEALTH_LABELS,
  ONBOARDING_STATUS_LABELS,
  OUTBOX_EMAIL_STATUS_LABELS,
  PERIOD_LABELS,
  REMINDER_KIND_LABELS,
  ROLE_LABELS,
  SOURCE_CONNECTION_STATUS_LABELS,
  SOURCE_ITEM_KIND_LABELS,
  SOURCE_PROVIDER_LABELS,
  STAGE_STATUS_LABELS,
  VALIDATION_TYPE_LABELS,
} from "./labels";

describe("Libellés français des enums", () => {
  it("couvre les rôles", () => {
    expect(ROLE_LABELS).toEqual({
      onboardee: "Onboardé",
      manager: "Manager",
      admin: "Admin",
    });
  });

  it("couvre les statuts d'onboarding", () => {
    expect(ONBOARDING_STATUS_LABELS).toEqual({
      invited: "Invité",
      profile_validated: "Profil validé",
      generating: "Génération en cours",
      draft_ready: "Brouillon prêt",
      active: "Actif",
      completed: "Terminé",
    });
  });

  it("couvre les périodes et statuts d'étape", () => {
    expect(PERIOD_LABELS.before_arrival).toBe("Avant l'arrivée");
    expect(STAGE_STATUS_LABELS).toEqual({
      done: "Terminé",
      in_progress: "En cours",
      todo: "À venir",
    });
  });

  it("couvre les missions et objectifs", () => {
    expect(OBJECTIVE_KIND_LABELS).toEqual({ personal: "Personnel", team: "Équipe" });
    expect(MISSION_KIND_LABELS).toEqual({ personal: "Personnel", team: "Équipe" });
    expect(VALIDATION_TYPE_LABELS).toEqual({
      self: "Auto-validation",
      manager: "Validation manager",
    });
    expect(MISSION_STATUS_LABELS).toEqual({
      todo: "À faire",
      submitted: "À valider",
      returned: "À reprendre",
      done: "Terminée",
    });
    expect(MISSION_DISPLAY_STATUS_LABELS).toEqual({
      done: "Terminée",
      submitted: "À valider",
      returned: "À reprendre",
      late: "En retard",
      in_progress: "En cours",
      todo: "À venir",
    });
  });

  it("couvre la santé de l'onboarding", () => {
    expect(ONBOARDING_HEALTH_LABELS).toEqual({
      on_track: "Dans les temps",
      late: "En retard",
      blocked: "Bloqué",
    });
  });

  it("couvre les sources et communications", () => {
    expect(SOURCE_PROVIDER_LABELS).toEqual({
      notion: "Notion",
      slack: "Slack",
      drive: "Google Drive",
      calendar: "Google Calendar",
      confluence: "Confluence",
    });
    expect(SOURCE_CONNECTION_STATUS_LABELS).toEqual({
      connected: "Connecté",
      disconnected: "Non connecté",
    });
    expect(SOURCE_ITEM_KIND_LABELS).toEqual({
      space: "Espace",
      channel: "Canal",
      folder: "Dossier",
      page: "Page",
      message: "Message",
      file: "Fichier",
    });
    expect(OUTBOX_EMAIL_STATUS_LABELS).toEqual({
      logged: "Journalisé",
      sent: "Envoyé",
      failed: "Échec",
    });
    expect(REMINDER_KIND_LABELS).toEqual({
      onboardee_reminder: "Relance onboardé",
      manager_alert: "Alerte manager",
    });
  });
});

import { describe, expect, it } from "vitest";

import { remindersDue, type ReminderOnboarding } from "./reminders";

// Repères : 2026-12-02 (mer), 2026-12-04 (ven), 2026-12-07 (lun).
// Entre 2026-12-02 et 2026-12-07 : 3 jours ouvrés (mer, jeu, ven).
// Entre 2026-12-04 et 2026-12-07 : 1 jour ouvré (ven).
const today = "2026-12-07";

const baseOnboarding: ReminderOnboarding = {
  id: "ob-1",
  status: "active",
  onboardeeUserId: "u-amina",
  managerUserId: "u-claire",
  missions: [
    { id: "m1", title: "Atelier roadmap", status: "todo", dueDate: "2026-12-02" }, // 3 j ouvrés
    { id: "m2", title: "Dossier RH", status: "returned", dueDate: "2026-12-04" }, // 1 j ouvré
    { id: "m3", title: "Livrable déposé", status: "submitted", dueDate: "2026-12-01" }, // en attente manager
    { id: "m4", title: "Mission future", status: "todo", dueDate: today }, // due aujourd'hui : pas en retard
    { id: "m5", title: "Mission faite", status: "done", dueDate: "2026-12-01" },
  ],
};

describe("Relances et alertes dues", () => {
  it("groupe les missions en retard en une seule relance par jour pour l'onboardé", () => {
    const due = remindersDue([baseOnboarding], today, []);
    const onboardeeReminders = due.filter((r) => r.kind === "onboardee_reminder");

    expect(onboardeeReminders).toHaveLength(1);
    expect(onboardeeReminders[0]).toMatchObject({
      kind: "onboardee_reminder",
      onboardingId: "ob-1",
      onboardeeUserId: "u-amina",
      missionIds: ["m1", "m2"],
    });
  });

  it("n'envoie pas de relance à l'onboardé si déjà envoyée le jour même, mais autorise le lendemain", () => {
    const sentToday = [
      { kind: "onboardee_reminder" as const, onboardingId: "ob-1", missionId: "m1", sentOn: today },
    ];
    const sentYesterday = [
      { kind: "onboardee_reminder" as const, onboardingId: "ob-1", missionId: "m1", sentOn: "2026-12-06" },
    ];

    expect(remindersDue([baseOnboarding], today, sentToday).filter((r) => r.kind === "onboardee_reminder")).toEqual([]);
    expect(remindersDue([baseOnboarding], today, sentYesterday).filter((r) => r.kind === "onboardee_reminder")).toHaveLength(1);
  });

  it("alerte le manager à partir de 3 jours ouvrés de retard, une seule fois par mission", () => {
    const due = remindersDue([baseOnboarding], today, []);
    const alerts = due.filter((r) => r.kind === "manager_alert");

    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toMatchObject({
      kind: "manager_alert",
      onboardingId: "ob-1",
      managerUserId: "u-claire",
      missionId: "m1",
      lateWorkingDays: 3,
    });

    const alreadyAlerted = [
      { kind: "manager_alert" as const, onboardingId: "ob-1", missionId: "m1", sentOn: "2026-12-05" },
    ];
    expect(remindersDue([baseOnboarding], today, alreadyAlerted).filter((r) => r.kind === "manager_alert")).toEqual([]);
  });

  it("ignore les onboardings non actifs et n'alerte pas sans manager", () => {
    const draft: ReminderOnboarding = { ...baseOnboarding, id: "ob-draft", status: "draft_ready" };
    const noManager: ReminderOnboarding = { ...baseOnboarding, id: "ob-nm", managerUserId: null };

    expect(remindersDue([draft], today, [])).toEqual([]);
    const nmDue = remindersDue([noManager], today, []);
    expect(nmDue.map((r) => r.kind)).toEqual(["onboardee_reminder"]);
  });
});

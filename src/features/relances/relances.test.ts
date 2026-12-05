import { describe, expect, it, vi } from "vitest";

import type { SentReminder } from "@/lib/domain";

import { isAuthorizedCron, remainingInStage, runReminders, runSummary, type RemindersDeps, type ReminderTarget } from "./relances";

const TODAY = "2026-12-03"; // mercredi

const AMINA: ReminderTarget = {
  id: "onb-amina",
  status: "active",
  onboardeeUserId: "u-amina",
  onboardeeName: "Amina Diallo",
  managerUserId: "u-claire",
  missions: [
    // 5 jours ouvrés de retard : relance + alerte manager.
    { id: "m-roadmap", title: "Atelier roadmap avec les Sales", status: "todo", dueDate: "2026-11-26", stageId: "s2", stageTitle: "Autonomie" },
    // 1 jour de retard : relance seulement.
    { id: "m-pitch", title: "Maîtriser le pitch Nébula", status: "returned", dueDate: "2026-12-02", stageId: "s2" },
    { id: "m-demo", title: "Préparer ta première démo", status: "todo", dueDate: "2026-12-20", stageId: "s2" },
    { id: "m-done", title: "Configurer tes accès", status: "done", dueDate: "2026-11-20", stageId: "s1" },
  ],
};

const THOMAS: ReminderTarget = {
  ...AMINA,
  id: "onb-thomas",
  onboardeeUserId: "u-thomas",
  onboardeeName: "Thomas Girard",
  missions: [{ id: "m-ok", title: "À temps", status: "todo", dueDate: "2026-12-10", stageId: "s1" }],
};

/** Fausse base : le journal rejette un doublon (kind, missionId, sentOn) comme la contrainte unique. */
function fakeDeps(targets: ReminderTarget[]) {
  const log: SentReminder[] = [];
  const deps: RemindersDeps = {
    loadTargets: vi.fn(async () => targets),
    loadSent: vi.fn(async () => [...log]),
    claim: vi.fn(async (rows: SentReminder[]) => {
      const fresh = rows.filter(
        (r) => !log.some((l) => l.kind === r.kind && l.missionId === r.missionId && l.sentOn === r.sentOn),
      );
      log.push(...fresh);
      return fresh.length;
    }),
    notify: vi.fn(async () => ({ notificationId: "n", email: null })),
  };
  return { deps, log };
}

describe("runReminders", () => {
  it("relance l'onboardé en retard et alerte son manager à 3 jours ouvrés", async () => {
    const { deps, log } = fakeDeps([AMINA, THOMAS]);

    const result = await runReminders(TODAY, deps);

    expect(result).toEqual({ reminders: 1, alerts: 1 });
    expect(deps.notify).toHaveBeenCalledTimes(2);
    expect(deps.notify).toHaveBeenCalledWith(
      "u-amina",
      expect.objectContaining({
        kind: "reminder",
        title: "2 missions en retard",
        href: "/missions/m-roadmap",
        email: expect.objectContaining({ subject: "Amina, 2 missions t'attendent" }),
      }),
    );
    expect(deps.notify).toHaveBeenCalledWith(
      "u-claire",
      expect.objectContaining({
        kind: "late_missions",
        title: "Amina Diallo est en retard",
        body: "« Atelier roadmap avec les Sales » a 5 jours ouvrés de retard.",
        href: "/manager/onboardes/onb-amina",
        email: expect.objectContaining({ subject: "Amina Diallo : « Atelier roadmap avec les Sales » en retard" }),
      }),
    );
    expect(log.map((l) => `${l.kind}:${l.missionId}`).sort()).toEqual([
      "manager_alert:m-roadmap",
      "onboardee_reminder:m-pitch",
      "onboardee_reminder:m-roadmap",
    ]);
  });

  it("n'envoie rien de plus au deuxième passage le même jour", async () => {
    const { deps } = fakeDeps([AMINA]);
    await runReminders(TODAY, deps);
    vi.mocked(deps.notify).mockClear();

    expect(await runReminders(TODAY, deps)).toEqual({ reminders: 0, alerts: 0 });
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it("relance de nouveau le lendemain, sans réalerter le manager", async () => {
    const { deps } = fakeDeps([AMINA]);
    await runReminders(TODAY, deps);

    expect(await runReminders("2026-12-04", deps)).toEqual({ reminders: 1, alerts: 0 });
  });

  it("n'envoie rien si un autre passage a déjà réservé l'envoi (double clic simultané)", async () => {
    const { deps } = fakeDeps([AMINA]);
    vi.mocked(deps.claim).mockResolvedValue(0);

    expect(await runReminders(TODAY, deps)).toEqual({ reminders: 0, alerts: 0 });
    expect(deps.notify).not.toHaveBeenCalled();
  });
});

describe("remainingInStage", () => {
  it("compte les missions non terminées de l'étape de la mission en retard", () => {
    expect(remainingInStage(AMINA.missions, "m-roadmap")).toBe(3);
    expect(remainingInStage(AMINA.missions, "inconnue")).toBe(0);
  });
});

describe("runSummary", () => {
  it("résume les envois pour le toast", () => {
    expect(runSummary({ reminders: 3, alerts: 1 })).toBe("3 relances, 1 alerte envoyées");
    expect(runSummary({ reminders: 1, alerts: 0 })).toBe("1 relance, 0 alerte envoyées");
    expect(runSummary({ reminders: 0, alerts: 0 })).toBe("Aucune relance à envoyer aujourd'hui");
  });
});

describe("isAuthorizedCron", () => {
  it("n'accepte que le bon secret en Bearer", () => {
    expect(isAuthorizedCron("Bearer s3cret", "s3cret")).toBe(true);
    expect(isAuthorizedCron("Bearer autre", "s3cret")).toBe(false);
    expect(isAuthorizedCron("s3cret", "s3cret")).toBe(false);
    expect(isAuthorizedCron(null, "s3cret")).toBe(false);
  });

  it("refuse tout tant que le secret n'est pas configuré", () => {
    expect(isAuthorizedCron("Bearer ", "")).toBe(false);
    expect(isAuthorizedCron("Bearer undefined", undefined)).toBe(false);
  });
});

import { createHash, timingSafeEqual } from "node:crypto";

import {
  remindersDue,
  type ManagerAlert,
  type OnboardeeReminder,
  type ReminderMission,
  type ReminderOnboarding,
  type SentReminder,
} from "@/lib/domain";
import type { IsoDate } from "@/lib/domain";
import type { NotifyInput, NotifyResult } from "@/lib/notify";

import { ManagerAlertEmail, managerAlertSubject } from "./emails/ManagerAlertEmail";
import { OnboardeeReminderEmail, onboardeeReminderSubject } from "./emails/OnboardeeReminderEmail";

export type ReminderTarget = Omit<ReminderOnboarding, "missions"> & {
  onboardeeName: string;
  managerName?: string | null;
  missions: (ReminderMission & { stageId: string | null; stageTitle?: string | null })[];
};

export type RemindersDeps = {
  /** Parcours actifs avec leurs missions. */
  loadTargets(): Promise<ReminderTarget[]>;
  /** Journal des envois (`reminder_log`). */
  loadSent(): Promise<SentReminder[]>;
  /**
   * Inscrit les envois au journal, en ignorant ceux déjà présents (contrainte unique),
   * et renvoie le nombre de lignes nouvelles : 0 = un autre passage a déjà envoyé.
   */
  claim(rows: SentReminder[]): Promise<number>;
  notify(userId: string, input: NotifyInput): Promise<NotifyResult>;
};

export type RunResult = { reminders: number; alerts: number };

function appUrl(path: string): string {
  return `${(process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "")}${path}`;
}

function firstName(name: string): string {
  return name.split(" ")[0] ?? name;
}

/** Missions pas encore terminées dans l'étape de `missionId`. */
export function remainingInStage(missions: ReminderTarget["missions"], missionId: string): number {
  const stageId = missions.find((m) => m.id === missionId)?.stageId;
  if (stageId === undefined) return 0;
  return missions.filter((m) => m.stageId === stageId && m.status !== "done").length;
}

function reminderNotification(reminder: OnboardeeReminder, target: ReminderTarget): NotifyInput {
  const count = reminder.missions.length;
  const first = reminder.missions[0];
  const path = `/missions/${first.id}`;
  return {
    kind: "reminder",
    title: count > 1 ? `${count} missions en retard` : "Une mission en retard",
    body: count > 1 ? `« ${first.title} » et ${count - 1} autre${count > 2 ? "s" : ""} ont dépassé leur échéance.` : `« ${first.title} » a dépassé son échéance.`,
    href: path,
    email: {
      subject: onboardeeReminderSubject(firstName(target.onboardeeName), count),
      react: OnboardeeReminderEmail({
        firstName: firstName(target.onboardeeName),
        missionTitles: reminder.missions.map((m) => m.title),
        remainingInStage: remainingInStage(target.missions, first.id),
        stageTitle: target.missions.find((m) => m.id === first.id)?.stageTitle ?? null,
        missionUrl: appUrl(path),
      }),
    },
  };
}

function alertNotification(alert: ManagerAlert, target: ReminderTarget): NotifyInput {
  const path = `/manager/onboardes/${target.id}`;
  return {
    kind: "late_missions",
    title: `${target.onboardeeName} est en retard`,
    body: `« ${alert.mission.title} » a ${alert.lateWorkingDays} jours ouvrés de retard.`,
    href: path,
    email: {
      subject: managerAlertSubject(target.onboardeeName, alert.mission.title),
      react: ManagerAlertEmail({
        managerFirstName: firstName(target.managerName ?? ""),
        onboardeeName: target.onboardeeName,
        missionTitle: alert.mission.title,
        lateWorkingDays: alert.lateWorkingDays,
        ficheUrl: appUrl(path),
      }),
    },
  };
}

/**
 * Relances du jour : l'onboardé en retard est relancé (une fois par jour), son manager alerté
 * à 3 jours ouvrés (une fois par mission). Chaque envoi est d'abord réservé dans `reminder_log` :
 * relancer deux fois le même jour, même simultanément, n'envoie rien de plus.
 */
export async function runReminders(today: IsoDate, deps: RemindersDeps): Promise<RunResult> {
  const [targets, sent] = await Promise.all([deps.loadTargets(), deps.loadSent()]);
  const byId = new Map(targets.map((t) => [t.id, t]));
  const result: RunResult = { reminders: 0, alerts: 0 };

  for (const due of remindersDue(targets, today, sent)) {
    const target = byId.get(due.onboardingId)!;
    const missionIds = due.kind === "onboardee_reminder" ? due.missionIds : [due.missionId];
    const claimed = await deps.claim(
      missionIds.map((missionId) => ({ kind: due.kind, onboardingId: due.onboardingId, missionId, sentOn: today })),
    );
    if (claimed === 0) continue;

    if (due.kind === "onboardee_reminder") {
      await deps.notify(due.onboardeeUserId, reminderNotification(due, target));
      result.reminders++;
    } else {
      await deps.notify(due.managerUserId, alertNotification(due, target));
      result.alerts++;
    }
  }
  return result;
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n > 1 ? "s" : ""}`;
}

/** Texte du toast : « 3 relances, 1 alerte envoyées ». */
export function runSummary({ reminders, alerts }: RunResult): string {
  if (reminders === 0 && alerts === 0) return "Aucune relance à envoyer aujourd'hui";
  return `${plural(reminders, "relance")}, ${plural(alerts, "alerte")} envoyées`;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** `Authorization: Bearer <CRON_SECRET>`, comparé à temps constant ; refusé si le secret n'est pas configuré. */
export function isAuthorizedCron(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header?.startsWith("Bearer ")) return false;
  return timingSafeEqual(sha256(header.slice("Bearer ".length)), sha256(secret));
}

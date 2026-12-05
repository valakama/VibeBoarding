import type { MissionStatus, OnboardingStatus } from "@/db/schema";

import type { IsoDate } from "./calendar";
import type { ReminderKind } from "./labels";
import { isLate, lateWorkingDays } from "./missions";

const MANAGER_ALERT_WORKING_DAYS = 3;

export type ReminderMission = {
  id: string;
  title: string;
  status: MissionStatus;
  dueDate: IsoDate | null;
};

export type ReminderOnboarding = {
  id: string;
  status?: OnboardingStatus;
  onboardeeUserId: string;
  managerUserId: string | null;
  missions: readonly ReminderMission[];
};

export type SentReminder = {
  kind: ReminderKind;
  onboardingId: string;
  missionId: string;
  sentOn: IsoDate;
};

export type OnboardeeReminder = {
  kind: "onboardee_reminder";
  onboardingId: string;
  onboardeeUserId: string;
  missionIds: string[];
  missions: ReminderMission[];
};

export type ManagerAlert = {
  kind: "manager_alert";
  onboardingId: string;
  managerUserId: string;
  missionId: string;
  mission: ReminderMission;
  lateWorkingDays: number;
};

export type DueReminder = OnboardeeReminder | ManagerAlert;

function needsOnboardeeAction(mission: ReminderMission, today: IsoDate): boolean {
  if (mission.status !== "todo" && mission.status !== "returned") return false;
  return isLate(mission, today);
}

/**
 * Calcule les relances à envoyer pour la date `today` :
 * - une relance groupée par jour et par onboardé dès qu'une échéance est dépassée ;
 * - une alerte manager par mission dès qu'elle atteint 3 jours ouvrés de retard.
 */
export function remindersDue(
  data: readonly ReminderOnboarding[],
  today: IsoDate,
  alreadySent: readonly SentReminder[],
): DueReminder[] {
  const remindedToday = new Set(
    alreadySent
      .filter((s) => s.kind === "onboardee_reminder" && s.sentOn === today)
      .map((s) => s.onboardingId),
  );
  const alertedMissions = new Set(
    alreadySent.filter((s) => s.kind === "manager_alert").map((s) => s.missionId),
  );

  const due: DueReminder[] = [];
  for (const onboarding of data) {
    if (onboarding.status !== undefined && onboarding.status !== "active") continue;
    const overdue = onboarding.missions.filter((m) => needsOnboardeeAction(m, today));
    if (overdue.length === 0) continue;

    if (!remindedToday.has(onboarding.id)) {
      due.push({
        kind: "onboardee_reminder",
        onboardingId: onboarding.id,
        onboardeeUserId: onboarding.onboardeeUserId,
        missionIds: overdue.map((m) => m.id),
        missions: overdue,
      });
    }

    due.push(...collectManagerAlerts(onboarding, overdue, today, alertedMissions));
  }
  return due;
}

function collectManagerAlerts(
  onboarding: ReminderOnboarding,
  overdue: readonly ReminderMission[],
  today: IsoDate,
  alertedMissions: Set<string>,
): ManagerAlert[] {
  if (onboarding.managerUserId === null) return [];
  const alerts: ManagerAlert[] = [];
  for (const mission of overdue) {
    if (alertedMissions.has(mission.id)) continue;
    const late = lateWorkingDays(mission, today);
    if (late < MANAGER_ALERT_WORKING_DAYS) continue;
    alerts.push({
      kind: "manager_alert",
      onboardingId: onboarding.id,
      managerUserId: onboarding.managerUserId,
      missionId: mission.id,
      mission,
      lateWorkingDays: late,
    });
  }
  return alerts;
}

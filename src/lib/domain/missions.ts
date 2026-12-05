import type { MissionStatus, ValidationType } from "@/db/schema";

import { workingDaysBetween, type IsoDate } from "./calendar";

export type MissionDisplayStatus =
  | "done"
  | "submitted"
  | "returned"
  | "late"
  | "in_progress"
  | "todo";

export type MissionTimingInput = {
  status: MissionStatus;
  dueDate: IsoDate | null;
};

export type MissionActionInput = {
  validationType: ValidationType;
  status: MissionStatus;
};

/** Une mission est en retard dès que son échéance est dépassée et qu'elle n'est pas terminée. */
export function isLate(mission: MissionTimingInput, today: IsoDate): boolean {
  if (mission.status === "done" || mission.dueDate === null) return false;
  return mission.dueDate < today;
}

/** Nombre de jours ouvrés de retard (0 si la mission n'est pas en retard). */
export function lateWorkingDays(mission: MissionTimingInput, today: IsoDate): number {
  if (!isLate(mission, today) || mission.dueDate === null) return 0;
  return workingDaysBetween(mission.dueDate, today);
}

/** Statut affiché sur les écrans onboardé et manager. */
export function missionDisplayStatus(
  mission: MissionTimingInput,
  options: { stageIsCurrent: boolean; today: IsoDate },
): MissionDisplayStatus {
  if (mission.status === "done") return "done";
  if (mission.status === "submitted") return "submitted";
  if (mission.status === "returned") return "returned";
  if (isLate(mission, options.today)) return "late";
  if (options.stageIsCurrent) return "in_progress";
  return "todo";
}

export function canSelfComplete(mission: MissionActionInput): boolean {
  return mission.validationType === "self" && (mission.status === "todo" || mission.status === "returned");
}

export function canSubmitDeliverable(mission: MissionActionInput): boolean {
  return (
    mission.validationType === "manager" &&
    (mission.status === "todo" || mission.status === "returned")
  );
}

export function canReview(mission: { status: MissionStatus }): boolean {
  return mission.status === "submitted";
}

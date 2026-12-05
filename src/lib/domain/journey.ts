import type { MissionStatus } from "@/db/schema";

import { latestDate, toIsoDate, workingDaysBetween, type IsoDate } from "./calendar";
import { isLate, type MissionTimingInput } from "./missions";

export type StageStatus = "done" | "in_progress" | "todo";
export type OnboardingHealth = "on_track" | "late" | "blocked";

export type JourneyProgress = {
  done: number;
  total: number;
  percent: number;
};

export type StageWithMissions<M extends { status: MissionStatus } = { status: MissionStatus }> = {
  position: number;
  missions: readonly M[];
};

export type PrerequisiteLink = {
  missionId: string;
  prerequisiteMissionId: string;
};

export type PrerequisiteWarning<T extends { id: string; title: string }> = {
  prerequisite: T;
  message: string;
};

export function journeyProgress(missions: readonly { status: MissionStatus }[]): JourneyProgress {
  const total = missions.length;
  if (total === 0) return { done: 0, total: 0, percent: 0 };
  const done = missions.filter((m) => m.status === "done").length;
  return { done, total, percent: Math.round((done / total) * 100) };
}

/** Première étape dans l'ordre contenant au moins une mission non terminée. */
export function currentStage<S extends StageWithMissions>(stages: readonly S[]): S | null {
  const ordered = [...stages].sort((a, b) => a.position - b.position);
  return ordered.find((stage) => stage.missions.some((m) => m.status !== "done")) ?? null;
}

export function stageStatus(
  stage: { missions: readonly { status: MissionStatus }[] },
  options?: { isCurrent?: boolean; isPast?: boolean },
): StageStatus {
  if (stage.missions.length === 0) {
    return options?.isPast ? "done" : "todo";
  }
  if (stage.missions.every((m) => m.status === "done")) {
    return "done";
  }
  if (options?.isCurrent !== undefined) {
    return options.isCurrent ? "in_progress" : "todo";
  }
  return stage.missions.some((m) => m.status === "done") ? "in_progress" : "todo";
}

function canReach(graph: Map<string, string[]>, start: string, target: string): boolean {
  const stack = [start];
  const visited = new Set<string>();
  while (stack.length > 0) {
    const node = stack.pop()!;
    if (node === target) return true;
    if (visited.has(node)) continue;
    visited.add(node);
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) stack.push(next);
    }
  }
  return false;
}

function acyclicPrerequisites(
  prerequisites: readonly PrerequisiteLink[],
): Map<string, string[]> {
  const graph = new Map<string, string[]>();
  for (const { missionId, prerequisiteMissionId } of prerequisites) {
    const list = graph.get(missionId) ?? [];
    list.push(prerequisiteMissionId);
    graph.set(missionId, list);
  }

  const valid = new Map<string, string[]>();
  for (const { missionId, prerequisiteMissionId } of prerequisites) {
    if (missionId === prerequisiteMissionId) continue;
    if (canReach(graph, prerequisiteMissionId, missionId)) continue;
    const list = valid.get(missionId) ?? [];
    list.push(prerequisiteMissionId);
    valid.set(missionId, list);
  }
  return valid;
}

/**
 * Première mission non terminée dont les prérequis (non circulaires) sont faits,
 * sinon la première mission non terminée.
 */
export function nextRecommendedMission<M extends { id: string; status: MissionStatus }>(
  missions: readonly M[],
  prerequisites: readonly PrerequisiteLink[],
): M | null {
  const remaining = missions.filter((m) => m.status !== "done");
  if (remaining.length === 0) return null;

  const statusById = new Map(missions.map((m) => [m.id, m.status]));
  const prereqs = acyclicPrerequisites(prerequisites);

  const ready = remaining.find((mission) =>
    (prereqs.get(mission.id) ?? []).every((id) => statusById.get(id) === "done"),
  );
  return ready ?? remaining[0];
}

/** Avertissements pour les prérequis non terminés d'une mission (jamais bloquant). */
export function prerequisiteWarnings<M extends { id: string; title: string; status: MissionStatus }>(
  mission: { id: string },
  missions: readonly M[],
  prerequisites: readonly PrerequisiteLink[],
): PrerequisiteWarning<M>[] {
  const byId = new Map(missions.map((m) => [m.id, m]));
  const prereqs = acyclicPrerequisites(prerequisites).get(mission.id) ?? [];

  const warnings: PrerequisiteWarning<M>[] = [];
  for (const prereqId of prereqs) {
    const prereq = byId.get(prereqId);
    if (!prereq || prereq.status === "done") continue;
    warnings.push({
      prerequisite: prereq,
      message: `Prérequis fortement recommandé : « ${prereq.title} »`,
    });
  }
  return warnings;
}

const BLOCKED_WORKING_DAYS = 5;

function toDay(value: Date | IsoDate): IsoDate {
  return typeof value === "string" ? value : toIsoDate(value);
}

/**
 * `blocked` si aucune mission terminée depuis 5 jours ouvrés alors qu'il en reste,
 * sinon `late` si au moins une mission est en retard, sinon `on_track`.
 */
export function onboardingHealth(
  missions: readonly (MissionTimingInput & { completedAt?: Date | IsoDate | null })[],
  today: IsoDate,
  options?: { referenceDate?: Date | IsoDate | null },
): OnboardingHealth {
  if (missions.every((m) => m.status === "done")) return "on_track";

  const doneDays = missions
    .filter((m) => m.status === "done" && m.completedAt != null)
    .map((m) => toDay(m.completedAt!));
  const lastActivity =
    latestDate(doneDays) ?? (options?.referenceDate != null ? toDay(options.referenceDate) : null);

  if (lastActivity !== null && workingDaysBetween(lastActivity, today) >= BLOCKED_WORKING_DAYS) {
    return "blocked";
  }
  if (missions.some((m) => isLate(m, today))) {
    return "late";
  }
  return "on_track";
}

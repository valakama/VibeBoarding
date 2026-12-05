import { PERIOD_LABELS } from "@/lib/domain";

import type { Draft, DraftMission, DraftStage } from "./types";

type MissionPatch = Partial<Omit<DraftMission, "id" | "isNew">>;
type StagePatch = Partial<Pick<DraftStage, "period" | "title" | "objective">>;

function mapMissions(draft: Draft, fn: (missions: DraftMission[], stage: DraftStage) => DraftMission[]): Draft {
  return { ...draft, stages: draft.stages.map((stage) => ({ ...stage, missions: fn(stage.missions, stage) })) };
}

export function updateStage(draft: Draft, stageId: string, patch: StagePatch): Draft {
  return { ...draft, stages: draft.stages.map((s) => (s.id === stageId ? { ...s, ...patch } : s)) };
}

export function updateMission(draft: Draft, missionId: string, patch: MissionPatch): Draft {
  return mapMissions(draft, (missions) => missions.map((m) => (m.id === missionId ? { ...m, ...patch } : m)));
}

/** Supprime la mission et la retire des prérequis des autres. */
export function removeMission(draft: Draft, missionId: string): Draft {
  return mapMissions(draft, (missions) =>
    missions
      .filter((m) => m.id !== missionId)
      .map((m) => ({ ...m, prerequisiteIds: m.prerequisiteIds.filter((id) => id !== missionId) })),
  );
}

export function blankMission(id: string): DraftMission {
  return {
    id,
    isNew: true,
    title: "Nouvelle mission",
    description: "",
    why: "",
    kind: "personal",
    objectiveId: null,
    validationType: "self",
    referentPersonId: null,
    dueDate: null,
    tagIds: [],
    sourceItemIds: [],
    prerequisiteIds: [],
  };
}

export function addMission(draft: Draft, stageId: string, mission: DraftMission): Draft {
  return mapMissions(draft, (missions, stage) => (stage.id === stageId ? [...missions, mission] : missions));
}

/** Monte ou descend la mission d'un cran dans son étape. */
export function moveMission(draft: Draft, missionId: string, direction: "up" | "down"): Draft {
  return mapMissions(draft, (missions) => {
    const from = missions.findIndex((m) => m.id === missionId);
    const to = direction === "up" ? from - 1 : from + 1;
    if (from < 0 || to < 0 || to >= missions.length) return missions;
    const next = [...missions];
    [next[from], next[to]] = [next[to], next[from]];
    return next;
  });
}

export function allMissions(draft: Draft): DraftMission[] {
  return draft.stages.flatMap((s) => s.missions);
}

/** Première erreur bloquante avant validation, ou `null`. */
export function draftError(draft: Draft): string | null {
  const missions = allMissions(draft);
  if (missions.length === 0) return "Le parcours doit contenir au moins une mission.";
  if (draft.stages.some((s) => !s.title.trim())) return "Chaque étape doit avoir un titre.";
  if (missions.some((m) => !m.title.trim())) return "Chaque mission doit avoir un titre.";
  return null;
}

/** « 2026-12-13 » → « 13/12/2026 » (sans fuseau, identique serveur et client). */
export function formatIsoDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}

export type ReferentAssignment = {
  personId: string;
  missions: { title: string; periodLabel: string }[];
};

/** Missions regroupées par référent, pour un e-mail par personne. */
export function referentAssignments(draft: Draft): ReferentAssignment[] {
  const byPerson = new Map<string, ReferentAssignment>();
  for (const stage of draft.stages) {
    for (const mission of stage.missions) {
      if (!mission.referentPersonId) continue;
      const entry = byPerson.get(mission.referentPersonId) ?? { personId: mission.referentPersonId, missions: [] };
      entry.missions.push({ title: mission.title, periodLabel: PERIOD_LABELS[stage.period] });
      byPerson.set(mission.referentPersonId, entry);
    }
  }
  return [...byPerson.values()];
}

export function referentSubject(onboardeeFirstName: string, missions: ReferentAssignment["missions"]): string {
  if (missions.length === 1) {
    const [{ title, periodLabel }] = missions;
    return `Tu es référent de ${onboardeeFirstName} pour la mission « ${title} », prévue ${periodLabel.toLowerCase()}`;
  }
  return `Tu es référent de ${onboardeeFirstName} pour ${missions.length} missions`;
}

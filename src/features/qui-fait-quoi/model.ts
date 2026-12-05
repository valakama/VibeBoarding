import type { MissionStatus, StagePeriod } from "@/db/schema";
import { currentStage, periodLabel } from "@/lib/domain";

export type OrgPersonInput = {
  id: string;
  fullName: string;
  jobTitle: string | null;
  teamId: string | null;
  managerPersonId: string | null;
  contactTopics: string[];
};

export type OrgTreeViewModel = {
  ceo: OrgPersonInput | null;
  manager: OrgPersonInput | null;
  me: OrgPersonInput | null;
  teammates: OrgPersonInput[];
  keyLeads: OrgPersonInput[];
};

export type ContactRow = {
  personId: string;
  topics: string;
  name: string;
};

export type BuddyInput = {
  id: string;
  fullName: string;
  jobTitle: string | null;
  email: string | null;
};

export type BuddyStageInput = {
  id: string;
  period: StagePeriod;
  position: number;
};

export type BuddyMissionInput = {
  id: string;
  stageId: string | null;
  position: number;
  title: string;
  status: MissionStatus;
  referent: { id: string; fullName: string; jobTitle: string | null } | null;
};

export type MissionReferentItem = {
  missionId: string;
  missionTitle: string;
  referentName: string;
  referentRole: string | null;
};

export type BuddyViewModel = {
  buddy: BuddyInput | null;
  currentStageLabel: string | null;
  referents: MissionReferentItem[];
};

function isKeySupportLead(person: OrgPersonInput): boolean {
  const role = (person.jobTitle ?? "").toLowerCase();
  return (
    person.teamId === null ||
    /\b(?:it|ops|rh)\b/.test(role) ||
    person.contactTopics.some((t) => /accès|matériel|congé|mutuelle/i.test(t))
  );
}

/** Construit le mini-organigramme centré sur l'onboardé. */
export function buildOrgTreeViewModel(input: {
  people: readonly OrgPersonInput[];
  currentPersonId: string | null;
  teamId: string | null;
}): OrgTreeViewModel {
  const byId = new Map(input.people.map((p) => [p.id, p]));
  const ceo = input.people.find((p) => p.managerPersonId === null) ?? null;
  const me = input.currentPersonId ? (byId.get(input.currentPersonId) ?? null) : null;
  const manager = me?.managerPersonId ? (byId.get(me.managerPersonId) ?? null) : null;

  const teammates = input.people
    .filter((p) => p.id !== me?.id && p.id !== manager?.id && input.teamId && p.teamId === input.teamId)
    .sort(
      (a, b) =>
        Number(b.contactTopics.length > 0) - Number(a.contactTopics.length > 0) ||
        a.fullName.localeCompare(b.fullName),
    )
    .slice(0, 2);

  const keyLeads = input.people
    .filter((p) => ceo && p.managerPersonId === ceo.id && p.id !== manager?.id)
    .sort((a, b) => Number(isKeySupportLead(b)) - Number(isKeySupportLead(a)))
    .slice(0, 2);

  return { ceo, manager, me, teammates, keyLeads };
}

function formatTopic(topic: string, isFirst: boolean): string {
  if (isFirst) return topic;
  return /^[A-Z0-9]{2,}$/.test(topic) ? topic : topic.charAt(0).toLowerCase() + topic.slice(1);
}

function formatContactTopics(topics: readonly string[]): string {
  return topics
    .slice(0, 2)
    .map((topic, index) => formatTopic(topic, index === 0))
    .join(", ");
}

/** Sélectionne et formate les contacts « À qui t'adresser ? ». */
export function buildContactRows(input: {
  people: readonly OrgPersonInput[];
  managerPersonId: string | null;
  teamId: string | null;
}): ContactRow[] {
  const candidates = input.people.filter((p) => p.contactTopics.length > 0 && p.managerPersonId !== null);
  const rank = (p: OrgPersonInput): number => {
    const joined = p.contactTopics.join(" ");
    if (/accès|matériel/i.test(joined)) return 0;
    if (/congé|mutuelle/i.test(joined)) return 1;
    if (p.id === input.managerPersonId) return 2;
    if (input.teamId && p.teamId === input.teamId) return 3;
    return 4;
  };

  return [...candidates]
    .sort((a, b) => rank(a) - rank(b))
    .slice(0, 4)
    .map((p) => ({
      personId: p.id,
      topics: formatContactTopics(p.contactTopics),
      name: p.fullName,
    }));
}

/** Construit la carte Buddy + référents de l'étape en cours. */
export function buildBuddyViewModel(input: {
  buddy: BuddyInput | null;
  stages: readonly BuddyStageInput[];
  missions: readonly BuddyMissionInput[];
}): BuddyViewModel {
  const orderedStages = [...input.stages].sort((a, b) => a.position - b.position);
  const stagesWithMissions = orderedStages.map((stage) => ({
    stage,
    position: stage.position,
    missions: input.missions.filter((m) => m.stageId === stage.id),
  }));
  const current = currentStage(stagesWithMissions);
  const stageMissions = current
    ? [...current.missions].sort((a, b) => a.position - b.position)
    : [];

  const referents: MissionReferentItem[] = stageMissions
    .filter((m): m is BuddyMissionInput & { referent: NonNullable<BuddyMissionInput["referent"]> } => m.referent !== null)
    .map((m) => ({
      missionId: m.id,
      missionTitle: m.title,
      referentName: m.referent.fullName,
      referentRole: m.referent.jobTitle,
    }));

  return {
    buddy: input.buddy,
    currentStageLabel: current ? periodLabel(current.stage.period) : null,
    referents,
  };
}

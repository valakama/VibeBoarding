// Briques de construction des parcours : profil, étapes, missions, retours, dates.
import { PERIOD_ORDER, type SeedContext, person, teamOf } from "./context";
import { addBusinessDays, addDays, addHours, at, toDateString } from "./dates";
import {
  COMMON_MISSIONS,
  NEGATIVE_COMMENTS,
  PERIOD_DUE_DAYS,
  TEAM_MISSIONS,
  POSITIVE_COMMENTS,
  STAGES,
  type MissionSeed,
  type Period,
} from "./data/journeys";
import { TEAM_MANAGERS, type TeamName } from "./data/org";
import { CITIES, COMPLETED_KEYS, LEARNING, SKILLS_BY_TEAM } from "./specs";

export type MissionStatus = "todo" | "submitted" | "returned" | "done";

export type PlannedMission = MissionSeed & {
  status: MissionStatus;
  due: Date;
  completedAt?: Date | null;
  submittedAt?: Date | null;
};

/** Mission du catalogue commun ou de l'équipe Produit, retrouvée par son titre. */
export function produitMission(title: string): MissionSeed {
  const found = [...COMMON_MISSIONS, ...TEAM_MISSIONS.Produit].find((m) => m.title === title);
  if (!found) throw new Error(`Mission inconnue : ${title}`);
  return found;
}

type ProfileDates ={ validatedAt: Date | null; extractedAt: Date };

export function profileFor(ctx: SeedContext, key: string, onboardingId: string, dates: ProfileDates) {
  const { rng } = ctx;
  const p = person(key);
  const [firstName, ...rest] = p.fullName.split(" ");
  const skills = [...SKILLS_BY_TEAM[teamOf(key)]].sort(() => rng.next() - 0.5).slice(0, 4);
  ctx.rows.profile.push({
    id: ctx.uid(),
    onboardingId,
    firstName,
    lastName: rest.join(" "),
    city: rng.pick(CITIES),
    languages: rng.chance(0.6) ? ["Français", "Anglais"] : ["Français", "Anglais", "Espagnol"],
    yearsOfExperience: rng.int(1, 9),
    education: rng.pick([
      "Master en informatique",
      "École d'ingénieurs",
      "École de commerce",
      "Licence professionnelle",
      "Master en statistiques",
    ]),
    lastPosition: `${p.jobTitle} chez ${rng.pick(["Qonto", "une agence web", "une PME industrielle", "un éditeur SaaS", "une start-up de la fintech"])}`,
    skills,
    learningPreferences: [rng.pick(LEARNING), rng.pick(LEARNING)].filter((v, i, a) => a.indexOf(v) === i),
    threeMonthGoals: `Être autonome comme ${p.jobTitle.toLowerCase()} et connaître chaque équipe.`,
    fieldOrigins: {
      firstName: "cv",
      lastName: "cv",
      city: "cv",
      languages: "cv",
      yearsOfExperience: "cv",
      education: "cv",
      lastPosition: "cv",
      skills: "edited",
      learningPreferences: "manual",
      threeMonthGoals: "manual",
    },
    extractedAt: dates.extractedAt,
    validatedAt: dates.validatedAt,
  });
}

function addStages(ctx: SeedContext, onboardingId: string, periods: Period[]): Map<Period, string> {
  const stageIds = new Map<Period, string>();
  periods.forEach((period, position) => {
    const id = ctx.uid();
    ctx.rows.stage.push({ id, onboardingId, position, title: STAGES[period].title, objective: STAGES[period].objective, period });
    stageIds.set(period, id);
  });
  return stageIds;
}

type MissionContext = {
  key: string;
  onboardingId: string;
  stageIds: Map<Period, string>;
  personalObjectiveId?: string;
};

function objectiveIdFor(ctx: SeedContext, mission: PlannedMission, journey: MissionContext): string | null {
  if (mission.kind !== "team") return journey.personalObjectiveId ?? null;
  return ctx.teamObjectiveIds.get(teamOf(journey.key))?.[mission.objective ?? 0] ?? null;
}

function referentFor(ctx: SeedContext, mission: PlannedMission, key: string): string | null {
  return mission.referent && mission.referent !== key ? ctx.personId.get(mission.referent)! : null;
}

const isValidatedByManager = (mission: PlannedMission) =>
  mission.status === "done" && mission.validation === "manager";

/** Livrable déposé : mission en attente de validation, ou déjà validée par le manager. */
function deliveryFields(ctx: SeedContext, mission: PlannedMission, id: string) {
  const submitted = mission.status === "submitted" || isValidatedByManager(mission);
  const delivered = submitted && mission.validation === "manager";
  return {
    deliverableUrl: delivered ? `https://www.notion.so/nebula/livrable-${id.slice(0, 8)}` : null,
    deliverableNote: delivered ? "Voici mon livrable, dis-moi ce que tu en penses." : null,
    submittedAt: submitted ? (mission.submittedAt ?? addDays(mission.completedAt ?? ctx.now, -1)) : null,
  };
}

function validationFields(ctx: SeedContext, mission: PlannedMission) {
  const validated = isValidatedByManager(mission);
  return {
    managerComment: validated && ctx.rng.chance(0.5) ? "Beau travail, merci !" : null,
    validatedAt: validated ? mission.completedAt : null,
    completedAt: mission.status === "done" ? mission.completedAt : null,
  };
}

function addMission(ctx: SeedContext, journey: MissionContext, mission: PlannedMission, position: number): string {
  const id = ctx.uid();
  ctx.rows.mission.push({
    id,
    onboardingId: journey.onboardingId,
    stageId: journey.stageIds.get(mission.period) ?? null,
    position,
    title: mission.title,
    description: mission.description,
    why: mission.why,
    kind: mission.kind,
    objectiveId: objectiveIdFor(ctx, mission, journey),
    validationType: mission.validation,
    status: mission.status,
    dueDate: toDateString(mission.due),
    referentPersonId: referentFor(ctx, mission, journey.key),
    ...deliveryFields(ctx, mission, id),
    ...validationFields(ctx, mission),
  });
  const tagId = ctx.teamTagIds.get(teamOf(journey.key))?.get(mission.tag);
  if (tagId) ctx.rows.missionTag.push({ missionId: id, tagId });
  const sourceId = mission.source && ctx.sourceItemId.get(mission.source);
  if (sourceId) ctx.rows.missionSource.push({ missionId: id, sourceItemId: sourceId });
  return id;
}

/** Quelques prérequis logiques entre missions du même parcours. */
const PREREQUISITES: [mission: string, prerequisite: string][] = [
  ["Présenter ta contribution à la démo de sprint", "Corriger un premier ticket « good first issue »"],
  ["Corriger un premier ticket « good first issue »", "Configurer tes accès aux outils"],
  ["Préparer ta première démo produit", "Maîtriser le pitch Nébula"],
  ["Porter un sujet de bout en bout", "Faire le bilan avec ton manager"],
];

/** Parcours à remplir : onboardé, étapes imposées (sinon celles des missions), objectif personnel. */
export type JourneyTarget = {
  key: string;
  onboardingId: string;
  periods?: Period[];
  personalObjectiveId?: string;
};

/** Ajoute les étapes et missions d'un parcours. Renvoie les ids des missions par titre. */
export function addMissions(ctx: SeedContext, target: JourneyTarget, missions: PlannedMission[]): Map<string, string> {
  const { key, onboardingId, ...options } = target;
  const periods = options.periods ?? PERIOD_ORDER.filter((period) => missions.some((m) => m.period === period));
  const journey: MissionContext = {
    key,
    onboardingId,
    stageIds: addStages(ctx, onboardingId, periods),
    personalObjectiveId: options.personalObjectiveId,
  };
  const ids = new Map<string, string>();
  missions.forEach((mission, position) => ids.set(mission.title, addMission(ctx, journey, mission, position)));

  for (const [mission, prerequisite] of PREREQUISITES) {
    const a = ids.get(mission);
    const b = ids.get(prerequisite);
    if (a && b) ctx.rows.missionPrerequisite.push({ missionId: a, prerequisiteMissionId: b });
  }
  return ids;
}

export function naturalDue(ctx: SeedContext, arrival: Date, period: Period): Date {
  const [min, max] = PERIOD_DUE_DAYS[period];
  return addBusinessDays(addDays(arrival, ctx.rng.int(min, max)), 0);
}

/** Répartit `n` dates de fin entre `from` et `to` (heures de bureau). */
export function spreadCompletions(ctx: SeedContext, n: number, range: { from: Date; to: Date }): Date[] {
  const { rng, now } = ctx;
  return Array.from({ length: n }, (_, i) => {
    const t = range.from.getTime() + ((range.to.getTime() - range.from.getTime()) * (i + 1)) / n;
    const d = at(addBusinessDays(new Date(t), 0), rng.int(9, 17), rng.pick([0, 15, 30, 45]));
    return d > now ? addHours(now, -1) : d;
  });
}

type FeedbackInput = { missionId: string; onboardingId: string; notUseful: boolean; probability: number };

export function addFeedback(ctx: SeedContext, { missionId, onboardingId, notUseful, probability }: FeedbackInput) {
  const { rng } = ctx;
  if (!rng.chance(probability)) return;
  const useful = notUseful ? rng.chance(0.25) : rng.chance(0.88);
  ctx.rows.missionFeedback.push({
    id: ctx.uid(),
    missionId,
    onboardingId,
    useful,
    comment: rng.chance(0.6) ? rng.pick(useful ? POSITIVE_COMMENTS : NEGATIVE_COMMENTS) : null,
  });
}

export function buddies(team: TeamName): string[] {
  return COMPLETED_KEYS.filter((k) => person(k).team === team);
}

export function baseOnboarding(ctx: SeedContext, key: string, arrival: Date) {
  const p = person(key);
  return {
    id: ctx.uid(),
    onboardeeUserId: ctx.userId.get(key)!,
    managerUserId: ctx.userId.get(TEAM_MANAGERS[teamOf(key)])!,
    teamId: ctx.teamId.get(p.team!)!,
    jobTitle: p.jobTitle,
    arrivalDate: toDateString(arrival),
  };
}

/** Parcours actif validé, profil rempli et objectif personnel. */
export function activeOnboarding(ctx: SeedContext, key: string, arrival: Date, buddy: string) {
  const base = baseOnboarding(ctx, key, arrival);
  const invitedAt = at(addDays(arrival, -14), 10);
  ctx.rows.onboarding.push({
    ...base,
    status: "active",
    buddyPersonId: ctx.personId.get(buddy)!,
    invitedAt,
    profileValidatedAt: at(addDays(arrival, -10), 18),
    draftGeneratedAt: at(addDays(arrival, -10), 18, 5),
    activatedAt: at(addDays(arrival, -8), 11),
    tourCompletedAt: at(arrival, 9, 30),
    createdAt: invitedAt,
  });
  profileFor(ctx, key, base.id, { validatedAt: at(addDays(arrival, -10), 18), extractedAt: at(addDays(arrival, -12), 9) });
  const objectiveId = ctx.uid();
  ctx.rows.objective.push({
    id: objectiveId,
    kind: "personal",
    onboardingId: base.id,
    title: `Être autonome comme ${person(key).jobTitle.toLowerCase()} d'ici 3 mois`,
  });
  return { onboardingId: base.id, objectiveId };
}

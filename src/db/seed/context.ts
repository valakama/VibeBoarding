// État partagé pendant la construction du seed : horloge, aléatoire, identifiants et lignes à insérer.
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import * as schema from "@/db/schema";

import { startOfDay } from "./dates";
import type { Period } from "./data/journeys";
import { PEOPLE, type TeamName } from "./data/org";
import { createRng, type Rng } from "./random";

export type SeedDb = PostgresJsDatabase<typeof schema>;

export type Insert<T extends { $inferInsert: unknown }> = T["$inferInsert"];

export const PERIOD_ORDER: Period[] = ["before_arrival", "week_1", "weeks_2_3", "month_2", "month_3"];

/** Lignes à insérer, table par table. */
export type SeedRows = {
  company: Insert<typeof schema.company>[];
  user: Insert<typeof schema.user>[];
  team: Insert<typeof schema.team>[];
  person: Insert<typeof schema.person>[];
  contextBlock: Insert<typeof schema.contextBlock>[];
  sourceConnection: Insert<typeof schema.sourceConnection>[];
  sourceItem: Insert<typeof schema.sourceItem>[];
  onboarding: Insert<typeof schema.onboarding>[];
  cvDocument: Insert<typeof schema.cvDocument>[];
  profile: Insert<typeof schema.profile>[];
  objective: Insert<typeof schema.objective>[];
  stage: Insert<typeof schema.stage>[];
  mission: Insert<typeof schema.mission>[];
  missionPrerequisite: Insert<typeof schema.missionPrerequisite>[];
  tag: Insert<typeof schema.tag>[];
  missionTag: Insert<typeof schema.missionTag>[];
  missionSource: Insert<typeof schema.missionSource>[];
  missionFeedback: Insert<typeof schema.missionFeedback>[];
  calendarEvent: Insert<typeof schema.calendarEvent>[];
  notification: Insert<typeof schema.notification>[];
};

export type SeedContext = {
  now: Date;
  today: Date;
  rng: Rng;
  uid: () => string;
  rows: SeedRows;
  personId: Map<string, string>;
  userId: Map<string, string>;
  teamId: Map<TeamName, string>;
  teamObjectiveIds: Map<TeamName, string[]>;
  teamTagIds: Map<TeamName, Map<string, string>>;
  sourceItemId: Map<string, string>;
};

function emptyRows(): SeedRows {
  return {
    company: [],
    user: [],
    team: [],
    person: [],
    contextBlock: [],
    sourceConnection: [],
    sourceItem: [],
    onboarding: [],
    cvDocument: [],
    profile: [],
    objective: [],
    stage: [],
    mission: [],
    missionPrerequisite: [],
    tag: [],
    missionTag: [],
    missionSource: [],
    missionFeedback: [],
    calendarEvent: [],
    notification: [],
  };
}

export function createContext(now: Date): SeedContext {
  const rng = createRng(20261206);
  return {
    now,
    today: startOfDay(now),
    rng,
    uid: () => rng.uuid(),
    rows: emptyRows(),
    personId: new Map(),
    userId: new Map(),
    teamId: new Map(),
    teamObjectiveIds: new Map(),
    teamTagIds: new Map(),
    sourceItemId: new Map(),
  };
}

const PEOPLE_BY_KEY = new Map(PEOPLE.map((p) => [p.key, p]));

export function person(key: string) {
  const found = PEOPLE_BY_KEY.get(key);
  if (!found) throw new Error(`Personne inconnue dans le seed : ${key}`);
  return found;
}

/** Équipe d'une personne qui en a forcément une (onboardés, managers). */
export function teamOf(key: string): TeamName {
  return person(key).team!;
}

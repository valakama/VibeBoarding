import {
  boolean,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
} from "drizzle-orm/pg-core";

import { objective, onboarding, stage } from "./journey";
import { person, team } from "./org";
import { sourceItem } from "./sources";
import { id, timestamps, tz } from "./_shared";

export const missionKindEnum = pgEnum("mission_kind", ["personal", "team"]);
export type MissionKind = (typeof missionKindEnum.enumValues)[number];

export const validationTypeEnum = pgEnum("validation_type", [
  "self",
  "manager",
]);
export type ValidationType = (typeof validationTypeEnum.enumValues)[number];

/** todo → submitted → (returned → submitted)* → done */
export const missionStatusEnum = pgEnum("mission_status", [
  "todo",
  "submitted",
  "returned",
  "done",
]);
export type MissionStatus = (typeof missionStatusEnum.enumValues)[number];

export const mission = pgTable(
  "mission",
  {
    id: id(),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    stageId: text().references(() => stage.id, { onDelete: "set null" }),
    position: integer().notNull().default(0),
    title: text().notNull(),
    description: text(),
    /** Pourquoi cette mission (justification affichée à l'onboardé). */
    why: text(),
    kind: missionKindEnum().notNull().default("personal"),
    objectiveId: text().references(() => objective.id, {
      onDelete: "set null",
    }),
    validationType: validationTypeEnum().notNull().default("self"),
    status: missionStatusEnum().notNull().default("todo"),
    dueDate: date({ mode: "string" }),
    referentPersonId: text().references(() => person.id, {
      onDelete: "set null",
    }),
    deliverableUrl: text(),
    deliverableNote: text(),
    submittedAt: tz(),
    managerComment: text(),
    validatedAt: tz(),
    completedAt: tz(),
    ...timestamps,
  },
  (t) => [index().on(t.onboardingId), index().on(t.stageId)],
);

export const missionPrerequisite = pgTable(
  "mission_prerequisite",
  {
    missionId: text()
      .notNull()
      .references(() => mission.id, { onDelete: "cascade" }),
    prerequisiteMissionId: text()
      .notNull()
      .references(() => mission.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.missionId, t.prerequisiteMissionId] })],
);

export const tag = pgTable(
  "tag",
  {
    id: id(),
    teamId: text().references(() => team.id, { onDelete: "cascade" }),
    label: text().notNull(),
    color: text(),
    ...timestamps,
  },
  (t) => [index().on(t.teamId)],
);

export const missionTag = pgTable(
  "mission_tag",
  {
    missionId: text()
      .notNull()
      .references(() => mission.id, { onDelete: "cascade" }),
    tagId: text()
      .notNull()
      .references(() => tag.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.missionId, t.tagId] })],
);

/** Sources (pages, messages, fichiers) qui ont servi à générer la mission. */
export const missionSource = pgTable(
  "mission_source",
  {
    missionId: text()
      .notNull()
      .references(() => mission.id, { onDelete: "cascade" }),
    sourceItemId: text()
      .notNull()
      .references(() => sourceItem.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [primaryKey({ columns: [t.missionId, t.sourceItemId] })],
);

export const missionFeedback = pgTable(
  "mission_feedback",
  {
    id: id(),
    missionId: text()
      .notNull()
      .unique()
      .references(() => mission.id, { onDelete: "cascade" }),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    useful: boolean().notNull(),
    comment: text(),
    ...timestamps,
  },
  (t) => [index().on(t.onboardingId)],
);

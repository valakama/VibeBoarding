import {
  customType,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { person, team } from "./org";
import { id, timestamps, tz } from "./_shared";

/** invited → profile_validated → generating → draft_ready → active → completed */
export const onboardingStatusEnum = pgEnum("onboarding_status", [
  "invited",
  "profile_validated",
  "generating",
  "draft_ready",
  "active",
  "completed",
]);
export type OnboardingStatus = (typeof onboardingStatusEnum.enumValues)[number];

export const stagePeriodEnum = pgEnum("stage_period", [
  "before_arrival",
  "week_1",
  "weeks_2_3",
  "month_2",
  "month_3",
]);
export type StagePeriod = (typeof stagePeriodEnum.enumValues)[number];

export const objectiveKindEnum = pgEnum("objective_kind", ["personal", "team"]);
export type ObjectiveKind = (typeof objectiveKindEnum.enumValues)[number];

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

/** Conseils finaux générés par l'IA, affichés à la fin du parcours. */
export type FinalTips = { title: string; body: string }[];

export const onboarding = pgTable(
  "onboarding",
  {
    id: id(),
    onboardeeUserId: text()
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    managerUserId: text().references(() => user.id, { onDelete: "set null" }),
    teamId: text().references(() => team.id, { onDelete: "set null" }),
    jobTitle: text(),
    arrivalDate: date({ mode: "string" }),
    status: onboardingStatusEnum().notNull().default("invited"),
    buddyPersonId: text().references(() => person.id, { onDelete: "set null" }),
    invitedAt: tz(),
    profileValidatedAt: tz(),
    draftGeneratedAt: tz(),
    activatedAt: tz(),
    completedAt: tz(),
    celebratedAt: tz(),
    tourCompletedAt: tz(),
    finalTips: jsonb().$type<FinalTips>(),
    generationError: text(),
    ...timestamps,
  },
  (t) => [index().on(t.managerUserId), index().on(t.teamId)],
);

export const cvDocument = pgTable(
  "cv_document",
  {
    id: id(),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    fileName: text().notNull(),
    mimeType: text().notNull(),
    data: bytea().notNull(),
    uploadedByUserId: text().references(() => user.id, {
      onDelete: "set null",
    }),
    ...timestamps,
  },
  (t) => [index().on(t.onboardingId)],
);

/** Origine de chaque champ du profil : extrait du CV, saisi, ou corrigé. */
export type FieldOrigin = "cv" | "manual" | "edited";

export const profile = pgTable("profile", {
  id: id(),
  onboardingId: text()
    .notNull()
    .unique()
    .references(() => onboarding.id, { onDelete: "cascade" }),
  firstName: text(),
  lastName: text(),
  city: text(),
  languages: text().array().notNull().default([]),
  yearsOfExperience: integer(),
  education: text(),
  lastPosition: text(),
  skills: text().array().notNull().default([]),
  learningPreferences: text().array().notNull().default([]),
  threeMonthGoals: text(),
  fieldOrigins: jsonb().$type<Record<string, FieldOrigin>>(),
  extractedAt: tz(),
  validatedAt: tz(),
  ...timestamps,
});

/** Objectif personnel (onboardingId) ou d'équipe (teamId). */
export const objective = pgTable(
  "objective",
  {
    id: id(),
    kind: objectiveKindEnum().notNull(),
    teamId: text().references(() => team.id, { onDelete: "cascade" }),
    onboardingId: text().references(() => onboarding.id, {
      onDelete: "cascade",
    }),
    title: text().notNull(),
    description: text(),
    ...timestamps,
  },
  (t) => [index().on(t.teamId), index().on(t.onboardingId)],
);

export const stage = pgTable(
  "stage",
  {
    id: id(),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    position: integer().notNull(),
    title: text().notNull(),
    objective: text(),
    period: stagePeriodEnum().notNull(),
    ...timestamps,
  },
  (t) => [index().on(t.onboardingId)],
);

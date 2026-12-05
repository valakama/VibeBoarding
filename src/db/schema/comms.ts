import {
  date,
  index,
  pgEnum,
  pgTable,
  text,
  unique,
} from "drizzle-orm/pg-core";

import { user } from "./auth";
import { onboarding } from "./journey";
import { mission } from "./missions";
import { id, timestamps, tz } from "./_shared";

export const notification = pgTable(
  "notification",
  {
    id: id(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    kind: text().notNull(),
    title: text().notNull(),
    body: text(),
    href: text(),
    readAt: tz(),
    ...timestamps,
  },
  (t) => [index().on(t.userId)],
);

export const outboxEmailStatusEnum = pgEnum("outbox_email_status", [
  "logged",
  "sent",
  "failed",
]);

/** Tous les emails passent par ici (en DEMO_MODE ils sont seulement journalisés). */
export const outboxEmail = pgTable("outbox_email", {
  id: id(),
  to: text().notNull(),
  subject: text().notNull(),
  html: text().notNull(),
  kind: text().notNull(),
  status: outboxEmailStatusEnum().notNull().default("logged"),
  providerMessageId: text(),
  error: text(),
  sentAt: tz(),
  ...timestamps,
});

export const reminderKindEnum = pgEnum("reminder_kind", [
  "onboardee_reminder",
  "manager_alert",
]);

/** Une relance au plus par type + mission + jour. */
export const reminderLog = pgTable(
  "reminder_log",
  {
    id: id(),
    kind: reminderKindEnum().notNull(),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    missionId: text()
      .notNull()
      .references(() => mission.id, { onDelete: "cascade" }),
    sentOn: date({ mode: "string" }).notNull(),
    ...timestamps,
  },
  (t) => [unique().on(t.kind, t.missionId, t.sentOn)],
);

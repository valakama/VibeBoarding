import {
  boolean,
  index,
  pgEnum,
  pgTable,
  text,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

import { onboarding } from "./journey";
import { mission } from "./missions";
import { team } from "./org";
import { id, timestamps, tz } from "./_shared";

export const sourceProviderEnum = pgEnum("source_provider", [
  "notion",
  "slack",
  "drive",
  "calendar",
  "confluence",
]);
export type SourceProvider = (typeof sourceProviderEnum.enumValues)[number];

export const sourceConnectionStatusEnum = pgEnum("source_connection_status", [
  "connected",
  "disconnected",
]);

export const sourceItemKindEnum = pgEnum("source_item_kind", [
  "space",
  "channel",
  "folder",
  "page",
  "message",
  "file",
]);
export type SourceItemKind = (typeof sourceItemKindEnum.enumValues)[number];

/** Connexion à un outil. `teamId` renseigné = source d'équipe, sinon d'entreprise. */
export const sourceConnection = pgTable(
  "source_connection",
  {
    id: id(),
    provider: sourceProviderEnum().notNull(),
    status: sourceConnectionStatusEnum().notNull().default("disconnected"),
    summary: text(),
    lastSyncedAt: tz(),
    teamId: text().references(() => team.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index().on(t.teamId)],
);

/** Élément d'une source, arborescent via `parentId`. */
export const sourceItem = pgTable(
  "source_item",
  {
    id: id(),
    connectionId: text()
      .notNull()
      .references(() => sourceConnection.id, { onDelete: "cascade" }),
    parentId: text().references((): AnyPgColumn => sourceItem.id, {
      onDelete: "cascade",
    }),
    kind: sourceItemKindEnum().notNull(),
    title: text().notNull(),
    url: text(),
    content: text(),
    isReference: boolean().notNull().default(false),
    enabledForAi: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.connectionId), index().on(t.parentId)],
);

export const calendarEvent = pgTable(
  "calendar_event",
  {
    id: id(),
    onboardingId: text()
      .notNull()
      .references(() => onboarding.id, { onDelete: "cascade" }),
    missionId: text().references((): AnyPgColumn => mission.id, {
      onDelete: "set null",
    }),
    title: text().notNull(),
    startsAt: tz().notNull(),
    endsAt: tz().notNull(),
    location: text(),
    provider: sourceProviderEnum(),
    ...timestamps,
  },
  (t) => [index().on(t.onboardingId)],
);

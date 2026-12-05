import { integer, pgTable, text, type AnyPgColumn } from "drizzle-orm/pg-core";

import { user } from "./auth";
import { id, timestamps } from "./_shared";

export const company = pgTable("company", {
  id: id(),
  name: text().notNull(),
  ...timestamps,
});

export const team = pgTable("team", {
  id: id(),
  name: text().notNull(),
  managerUserId: text().references(() => user.id, { onDelete: "set null" }),
  ...timestamps,
});

/** Organigramme : une personne de l'entreprise (avec ou sans compte). */
export const person = pgTable("person", {
  id: id(),
  fullName: text().notNull(),
  jobTitle: text(),
  teamId: text().references(() => team.id, { onDelete: "set null" }),
  managerPersonId: text().references((): AnyPgColumn => person.id, {
    onDelete: "set null",
  }),
  email: text(),
  /** Sujets sur lesquels on peut la contacter. */
  contactTopics: text().array().notNull().default([]),
  ...timestamps,
});

/** Blocs de contexte de l'entreprise, fournis à l'IA. */
export const contextBlock = pgTable("context_block", {
  id: id(),
  title: text().notNull(),
  content: text().notNull(),
  position: integer().notNull().default(0),
  ...timestamps,
});

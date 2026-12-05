import { text, timestamp } from "drizzle-orm/pg-core";

/** Identifiant texte (uuid v4) généré côté application. */
export const id = () =>
  text()
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID());

/** Date avec fuseau (`timestamptz`). */
export const tz = () => timestamp({ withTimezone: true, mode: "date" });

/** `createdAt` / `updatedAt`, présents sur toutes les tables. */
export const timestamps = {
  createdAt: tz().notNull().defaultNow(),
  updatedAt: tz()
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

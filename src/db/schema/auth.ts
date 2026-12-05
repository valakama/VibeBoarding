// Tables Better Auth (user, session, account, verification), écrites selon
// le schéma de base de Better Auth + champs additionnels de `user`
// déclarés dans src/lib/auth/auth.ts (role, teamId, personId).
import { boolean, index, pgEnum, pgTable, text } from "drizzle-orm/pg-core";

import { timestamps, tz } from "./_shared";

export const roleEnum = pgEnum("role", ["onboardee", "manager", "admin"]);
export type Role = (typeof roleEnum.enumValues)[number];

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  ...timestamps,
  // Champs additionnels
  role: roleEnum().notNull().default("onboardee"),
  // Références souples (pas de FK) : team/person dépendent elles-mêmes de user.
  teamId: text(),
  personId: text(),
});

export const session = pgTable(
  "session",
  {
    id: text().primaryKey(),
    expiresAt: tz().notNull(),
    token: text().notNull().unique(),
    ipAddress: text(),
    userAgent: text(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index().on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text().primaryKey(),
    accountId: text().notNull(),
    providerId: text().notNull(),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text(),
    refreshToken: text(),
    idToken: text(),
    accessTokenExpiresAt: tz(),
    refreshTokenExpiresAt: tz(),
    scope: text(),
    password: text(),
    ...timestamps,
  },
  (t) => [index().on(t.userId)],
);

export const verification = pgTable(
  "verification",
  {
    id: text().primaryKey(),
    identifier: text().notNull(),
    value: text().notNull(),
    expiresAt: tz().notNull(),
    ...timestamps,
  },
  (t) => [index().on(t.identifier)],
);

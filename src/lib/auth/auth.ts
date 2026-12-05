// Configuration Better Auth PROVISOIRE (ticket #6) : adaptateur Drizzle
// Postgres + champs additionnels de `user`. Le ticket #10 reprend ce fichier
// (fournisseurs OAuth, connexion démo, cookies Next).
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";

import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.APP_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  user: {
    additionalFields: {
      role: {
        type: ["onboardee", "manager", "admin"],
        required: false,
        defaultValue: "onboardee",
        input: false,
      },
      teamId: { type: "string", required: false, input: false },
      personId: { type: "string", required: false, input: false },
    },
  },
});

export type Auth = typeof auth;

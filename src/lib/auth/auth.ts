// Configuration Better Auth : adaptateur Drizzle Postgres, champs additionnels
// de `user` et connexion par lien magique (utilisée par la connexion de démo).
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";

import { db } from "@/db";
import { account, session, user, verification } from "@/db/schema";

import { captureDemoToken, isDemoMode } from "./demo-mode";
import { accountLinking, socialProviders } from "./sso";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? process.env.APP_URL,
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: { user, session, account, verification },
  }),
  // Vrai SSO Google (#31) : actif seulement si GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET sont définis.
  socialProviders: socialProviders(process.env),
  account: { accountLinking },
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
  plugins: [
    magicLink({
      // Pas d'inscription libre : les comptes sont créés par le manager ou le seed.
      disableSignUp: true,
      sendMagicLink: async ({ email, token }) => {
        // Aucun e-mail de connexion n'est envoyé : en démo, la route
        // /demo/login récupère le jeton et ouvre la session aussitôt.
        if (!isDemoMode()) {
          throw new Error("La connexion par lien magique n'est ouverte qu'en mode démo.");
        }
        captureDemoToken(email, token);
      },
    }),
    // Doit rester le dernier plugin : pose les cookies depuis les Server Actions.
    nextCookies(),
  ],
});

export type Auth = typeof auth;

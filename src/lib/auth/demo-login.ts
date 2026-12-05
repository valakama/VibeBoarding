// Connexion de démo : ouvre une vraie session Better Auth pour un compte du seed,
// sans mot de passe, via le plugin lien magique (jeton capturé côté serveur).
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { user, type OnboardingStatus, type Role } from "@/db/schema";

import { auth } from "./auth";
import { takeDemoToken } from "./demo-mode";
import { homePathForUser } from "./session";

export type DemoSignIn = {
  /** En-têtes `Set-Cookie` de la session créée. */
  setCookies: string[];
  homePath: string;
};

/** Connecte `email` ; `null` si aucun compte ne porte cet e-mail. */
export async function signInAsDemoUser(
  email: string,
  requestHeaders: Headers,
): Promise<DemoSignIn | null> {
  const account = await db.query.user.findFirst({
    columns: { id: true, role: true },
    where: eq(user.email, email.toLowerCase()),
  });
  if (!account) return null;

  await auth.api.signInMagicLink({
    body: { email: email.toLowerCase() },
    headers: requestHeaders,
  });
  const token = takeDemoToken(email);
  if (!token) throw new Error(`Aucun jeton de connexion pour ${email}.`);

  const verified = await auth.api.magicLinkVerify({
    query: { token },
    headers: requestHeaders,
    asResponse: true,
  });
  if (!verified.ok) throw new Error(`Connexion de ${email} refusée (${verified.status}).`);

  return {
    setCookies: verified.headers.getSetCookie(),
    homePath: await homePathForUser({ id: account.id, role: account.role }),
  };
}

export type DemoAccount = {
  email: string;
  name: string;
  role: Role;
  jobTitle: string | null;
  teamName: string | null;
  onboardingStatus: OnboardingStatus | null;
};

const ROLE_ORDER: Record<Role, number> = { admin: 0, manager: 1, onboardee: 2 };

/** Comptes proposés par le sélecteur de personnages, admin puis managers puis onboardés. */
export async function listDemoAccounts(): Promise<DemoAccount[]> {
  const [users, journeys] = await Promise.all([
    db.query.user.findMany({
      columns: { id: true, email: true, name: true, role: true },
      with: { person: { columns: { jobTitle: true } }, team: { columns: { name: true } } },
    }),
    db.query.onboarding.findMany({ columns: { onboardeeUserId: true, status: true } }),
  ]);
  const statusByUser = new Map(journeys.map((j) => [j.onboardeeUserId, j.status]));
  return users
    .map((u) => ({
      email: u.email,
      name: u.name,
      role: u.role,
      jobTitle: u.person?.jobTitle ?? null,
      teamName: u.team?.name ?? null,
      onboardingStatus: statusByUser.get(u.id) ?? null,
    }))
    .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || a.name.localeCompare(b.name, "fr"));
}

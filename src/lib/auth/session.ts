// Contrat de session : les SIGNATURES de getCurrentUser, requireUser et
// requireRole sont figées (#6). Implémentation réelle avec Better Auth (#10).
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { db } from "@/db";
import { onboarding, type Role } from "@/db/schema";

import { auth } from "./auth";
import { homePathFor } from "./routing";

export type { Role };

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
  personId: string | null;
};

export const SIGN_IN_PATH = "/connexion";

/** Utilisateur connecté, ou `null` s'il n'y en a pas. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, role, teamId, personId } = session.user;
  return {
    id,
    name,
    email,
    role: role as Role,
    teamId: teamId ?? null,
    personId: personId ?? null,
  };
}

/** Utilisateur connecté ; redirige vers la connexion s'il n'y en a pas. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(SIGN_IN_PATH);
  return user;
}

/**
 * Utilisateur connecté ayant l'un des rôles donnés ; sinon redirection vers
 * la connexion (pas de session) ou vers la page d'arrivée de son rôle.
 */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect(await homePathForUser(user));
  return user;
}

/** Page d'arrivée de l'utilisateur (lit le statut de son parcours s'il est onboardé). */
export async function homePathForUser(user: Pick<CurrentUser, "id" | "role">): Promise<string> {
  if (user.role !== "onboardee") return homePathFor({ role: user.role });
  const journey = await db.query.onboarding.findFirst({
    columns: { status: true },
    where: eq(onboarding.onboardeeUserId, user.id),
  });
  return homePathFor({ role: user.role, onboardingStatus: journey?.status ?? null });
}

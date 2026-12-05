// Contrat de session : les SIGNATURES de ce fichier sont figées.
// Implémentation PROVISOIRE (ticket #6) : renvoie des personas fictifs pour que
// les écrans (#7, #8) s'affichent avant la vraie connexion. Le ticket #10
// remplace l'implémentation par Better Auth sans changer l'interface.
import type { Role } from "@/db/schema";

export type { Role };

export type CurrentUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  teamId: string | null;
  personId: string | null;
};

const FAKE_USERS: Record<Role, CurrentUser> = {
  onboardee: {
    id: "fake-michel-durand",
    name: "Michel Durand",
    email: "michel.durand@nebula.example",
    role: "onboardee",
    teamId: null,
    personId: null,
  },
  manager: {
    id: "fake-claire-petit",
    name: "Claire Petit",
    email: "claire.petit@nebula.example",
    role: "manager",
    teamId: null,
    personId: null,
  },
  admin: {
    id: "fake-jeanne-morel",
    name: "Jeanne Morel",
    email: "jeanne.morel@nebula.example",
    role: "admin",
    teamId: null,
    personId: null,
  },
};

/** Utilisateur connecté, ou `null` s'il n'y en a pas. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  return FAKE_USERS.onboardee;
}

/** Utilisateur connecté ; redirige vers la connexion s'il n'y en a pas. */
export async function requireUser(): Promise<CurrentUser> {
  return FAKE_USERS.onboardee;
}

/**
 * Utilisateur connecté ayant l'un des rôles donnés ; sinon redirection.
 * Provisoire : renvoie le persona fictif du premier rôle demandé.
 */
export async function requireRole(...roles: Role[]): Promise<CurrentUser> {
  if (roles.includes("manager")) return FAKE_USERS.manager;
  if (roles.includes("admin")) return FAKE_USERS.admin;
  return FAKE_USERS.onboardee;
}

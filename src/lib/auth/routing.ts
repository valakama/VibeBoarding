// Aiguillage pur : page d'arrivée de chaque utilisateur et routes publiques.
import type { OnboardingStatus, Role } from "@/db/schema";

export type HomeTarget = {
  role: Role;
  /** Statut du parcours, pour un onboardé (`null` s'il n'en a pas). */
  onboardingStatus?: OnboardingStatus | null;
};

const ONBOARDEE_HOME: Record<OnboardingStatus, string> = {
  invited: "/profil",
  profile_validated: "/en-attente",
  generating: "/en-attente",
  draft_ready: "/en-attente",
  active: "/accueil",
  completed: "/accueil",
};

export function homePathFor({ role, onboardingStatus }: HomeTarget): string {
  if (role === "admin") return "/admin";
  if (role === "manager") return "/manager";
  return onboardingStatus ? ONBOARDEE_HOME[onboardingStatus] : "/profil";
}

/** Préfixes accessibles sans session (le segment entier et ses sous-chemins). */
const PUBLIC_PREFIXES = [
  "/confidentialite",
  "/mentions-legales",
  "/health",
  "/connexion",
  "/demo",
  "/api/auth",
  "/api/cron",
];

export function isPublicPath(pathname: string): boolean {
  if (pathname === "/") return true;
  return PUBLIC_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

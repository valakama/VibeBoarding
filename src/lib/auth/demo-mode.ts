// Mode démo : connexion en choisissant un personnage (DEMO_MODE=true).
import { createHash, timingSafeEqual } from "node:crypto";

export function isDemoMode(): boolean {
  return process.env.DEMO_MODE === "true";
}

export type DemoAccessInput = {
  /** DEMO_ACCESS_KEY : absente ou vide, la démo reste ouverte (local, CI). */
  configuredKey: string | undefined;
  /** Valeur du paramètre `?cle=`. */
  providedKey?: string | null;
  /** Valeur du cookie d'accès démo. */
  cookieValue?: string | null;
};

export type DemoAccessDecision = "open" | "grant" | "allow" | "deny";

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

/** Comparaison à temps constant : les deux empreintes ont toujours la même longueur. */
function sameSecret(a: string, b: string): boolean {
  return timingSafeEqual(sha256(a), sha256(b));
}

/** Valeur du cookie d'accès démo : empreinte SHA-256 (hex) de la clé, jamais la clé en clair. */
export function demoAccessCookieValue(key: string): string {
  return sha256(key).toString("hex");
}

export function demoAccess({
  configuredKey,
  providedKey,
  cookieValue,
}: DemoAccessInput): DemoAccessDecision {
  if (!configuredKey) return "open";
  if (providedKey && sameSecret(providedKey, configuredKey)) return "grant";
  if (cookieValue && sameSecret(cookieValue, demoAccessCookieValue(configuredKey))) return "allow";
  return "deny";
}

/** Jetons de lien magique en attente, par e-mail (un seul processus en démo). */
const pendingTokens = new Map<string, string>();

export function captureDemoToken(email: string, token: string): void {
  pendingTokens.set(email.toLowerCase(), token);
}

/** Renvoie puis oublie le jeton capturé pour cet e-mail. */
export function takeDemoToken(email: string): string | undefined {
  const key = email.toLowerCase();
  const token = pendingTokens.get(key);
  pendingTokens.delete(key);
  return token;
}

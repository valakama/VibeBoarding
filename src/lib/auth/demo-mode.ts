// Mode démo : connexion en choisissant un personnage (DEMO_MODE=true).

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

export function demoAccess({ configuredKey }: DemoAccessInput): DemoAccessDecision {
  if (!configuredKey) return "open";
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

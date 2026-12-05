import type { Page } from "@playwright/test";

/**
 * Personas du seed (#9), domaine réservé `nebula.example`.
 * États détaillés : AGENTS.md et ticket #9.
 */
export const PERSONAS = {
  admin: "jeanne.morel@nebula.example",
  manager: "claire.petit@nebula.example",
  /** Michel Durand : `active`, « Jour 4 » (planche Main). */
  onboardee: "michel.durand@nebula.example",
  michel: "michel.durand@nebula.example",
  amina: "amina.diallo@nebula.example",
  ines: "ines.lambert@nebula.example",
  thomas: "thomas.girard@nebula.example",
  nina: "nina.rousseau@nebula.example",
  paul: "paul.lefevre@nebula.example",
  sofia: "sofia.martins@nebula.example",
} as const;

/**
 * Se connecte en tant que `email` via la route de démo `/demo/login?as=<email>`
 * (créée par #10). Avant #10 la route renvoie une 404 : la session provisoire
 * (src/lib/auth/session.ts) prend alors le relais.
 */
export async function loginAs(page: Page, email: string) {
  await page.goto(`/demo/login?as=${encodeURIComponent(email)}`);
}

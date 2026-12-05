import { Resend } from "resend";

import type { Mailer } from "./send-email";

const DEFAULT_FROM = "Nébula <bado@nebula.arnaud-fievet.fr>";

let resend: { key: string; client: Resend } | undefined;

/** Client Resend si `RESEND_API_KEY` est définie, sinon `null` (e-mail seulement enregistré). */
export function resendFromEnv(): Mailer | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (resend?.key !== key) resend = { key, client: new Resend(key) };
  return resend.client;
}

/** Expéditeur `EMAIL_FROM`, ou l'adresse du domaine vérifié (#39). */
export function senderFromEnv(): string {
  return process.env.EMAIL_FROM || DEFAULT_FROM;
}

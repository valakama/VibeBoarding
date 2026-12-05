import { Resend } from "resend";

import { outboxStore } from "./outbox-store";
import { createEmailSender, type EmailMessage, type Mailer, type SendEmailResult } from "./send-email";

export { badoUrl, EmailButton, EmailLayout, type BadoPose, type EmailLayoutProps } from "./email-layout";
export { getOutboxEmail, listOutboxEmails } from "./outbox-store";
export { isReservedAddress, type EmailMessage, type SendEmailResult } from "./send-email";

const DEFAULT_FROM = "Nébula <bado@nebula.arnaud-fievet.fr>";

let resend: { key: string; client: Resend } | undefined;

/** Client Resend si `RESEND_API_KEY` est définie, sinon `null` (e-mail seulement enregistré). */
function resendFromEnv(): Mailer | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  if (resend?.key !== key) resend = { key, client: new Resend(key) };
  return resend.client;
}

/** Enregistre l'e-mail dans `outbox_email` et l'envoie par Resend si possible. Ne lève jamais. */
export function sendEmail(message: EmailMessage): Promise<SendEmailResult> {
  const send = createEmailSender({
    store: outboxStore,
    getMailer: resendFromEnv,
    from: process.env.EMAIL_FROM ?? DEFAULT_FROM,
  });
  return send(message);
}

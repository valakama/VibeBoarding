import { outboxStore } from "./outbox-store";
import { resendFromEnv, senderFromEnv } from "./resend-mailer";
import { createEmailSender, type EmailMessage, type SendEmailResult } from "./send-email";

export { badoUrl, EmailButton, EmailLayout, type BadoPose, type EmailLayoutProps } from "./email-layout";
export { getOutboxEmail, listOutboxEmails } from "./outbox-store";
export { isReservedAddress, type EmailMessage, type OutboxStatus, type SendEmailResult } from "./send-email";

/** Enregistre l'e-mail dans `outbox_email` et l'envoie par Resend si possible. Un échec d'envoi ne lève pas. */
export function sendEmail(message: EmailMessage): Promise<SendEmailResult> {
  const send = createEmailSender({ store: outboxStore, getMailer: resendFromEnv, from: senderFromEnv() });
  return send(message);
}

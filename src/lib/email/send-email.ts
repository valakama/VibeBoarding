import { render } from "@react-email/components";
import type { ReactElement } from "react";
import type { CreateEmailOptions, CreateEmailResponse } from "resend";

export type OutboxStatus = "logged" | "sent" | "failed";

export type OutboxRow = { to: string; subject: string; html: string; kind: string };

export type OutboxPatch = {
  status: OutboxStatus;
  providerMessageId?: string;
  error?: string;
  sentAt?: Date;
};

/** Où l'on enregistre chaque e-mail (table `outbox_email` en vrai, mémoire en test). */
export type OutboxStore = {
  insert(row: OutboxRow): Promise<{ id: string }>;
  update(id: string, patch: OutboxPatch): Promise<void>;
};

/** Ce dont on a besoin du client Resend. */
export type Mailer = {
  emails: { send(payload: CreateEmailOptions): Promise<CreateEmailResponse> };
};

export type EmailMessage = {
  to: string;
  subject: string;
  react: ReactElement;
  /** Type d'e-mail (invitation, relance…), affiché dans la boîte de démo. */
  kind: string;
};

export type SendEmailResult = { id: string; status: OutboxStatus };

export type EmailSenderDeps = {
  store: OutboxStore;
  /** Renvoie `null` quand aucune clé Resend n'est configurée : l'e-mail est seulement enregistré. */
  getMailer: () => Mailer | null;
  from: string;
};

/** Domaines réservés (RFC 2606) : jamais de vrai destinataire, donc jamais d'envoi. */
const RESERVED_TLDS = ["example", "test", "invalid", "localhost"];
const RESERVED_DOMAINS = ["example.com", "example.net", "example.org"];

export function isReservedAddress(address: string): boolean {
  const domain = address.split("@").pop()?.toLowerCase() ?? "";
  const tld = domain.split(".").pop() ?? "";
  if (RESERVED_TLDS.includes(tld)) return true;
  return RESERVED_DOMAINS.some((reserved) => domain === reserved || domain.endsWith(`.${reserved}`));
}

/**
 * Enregistre toujours l'e-mail, puis l'envoie par Resend si possible.
 * Un échec d'envoi ne lève pas : il est enregistré en `failed`. Une base indisponible, elle, lève.
 */
export function createEmailSender({ store, getMailer, from }: EmailSenderDeps) {
  return async function sendEmail(message: EmailMessage): Promise<SendEmailResult> {
    const html = await render(message.react);
    const { id } = await store.insert({
      to: message.to,
      subject: message.subject,
      html,
      kind: message.kind,
    });

    const mailer = isReservedAddress(message.to) ? null : getMailer();
    if (!mailer) return { id, status: "logged" };

    const patch = await deliver(mailer, { from, to: message.to, subject: message.subject, html });
    await store.update(id, patch);
    return { id, status: patch.status };
  };
}

async function deliver(mailer: Mailer, payload: CreateEmailOptions): Promise<OutboxPatch> {
  try {
    const { data, error } = await mailer.emails.send(payload);
    if (error) return failed(error.message);
    return { status: "sent", providerMessageId: data.id, sentAt: new Date() };
  } catch (error) {
    return failed(error instanceof Error ? error.message : String(error));
  }
}

function failed(reason: string): OutboxPatch {
  console.warn(`[email] échec d'envoi : ${reason}`);
  return { status: "failed", error: reason };
}

import type { ReactElement } from "react";

import type { EmailMessage, SendEmailResult } from "@/lib/email/send-email";

export type NotificationRow = {
  userId: string;
  kind: string;
  title: string;
  body?: string;
  href?: string;
};

export type NotifierStore = {
  insertNotification(row: NotificationRow): Promise<{ id: string }>;
  findUserEmail(userId: string): Promise<string | null>;
  findPersonEmail(personId: string): Promise<string | null>;
};

export type NotifierDeps = {
  store: NotifierStore;
  sendEmail: (message: EmailMessage) => Promise<SendEmailResult>;
};

export type NotifyInput = Omit<NotificationRow, "userId"> & {
  /** E-mail envoyé en plus de la notification, à l'adresse du compte. */
  email?: { subject: string; react: ReactElement };
};

export type NotifyResult = { notificationId: string; email: SendEmailResult | null };

export function createNotifier({ store, sendEmail }: NotifierDeps) {
  /** Notification dans l'app et, si `email` est fourni, e-mail à l'utilisateur. */
  async function notify(userId: string, { email, ...notification }: NotifyInput): Promise<NotifyResult> {
    const { id } = await store.insertNotification({ userId, ...notification });
    if (!email) return { notificationId: id, email: null };

    const to = await store.findUserEmail(userId);
    if (!to) {
      console.warn(`[notify] utilisateur ${userId} sans adresse : e-mail non envoyé`);
      return { notificationId: id, email: null };
    }
    const sent = await sendEmail({ to, ...email, kind: notification.kind });
    return { notificationId: id, email: sent };
  }

  /** Référents et buddy n'ont pas de compte : e-mail seulement. `null` si la personne n'a pas d'adresse. */
  async function notifyPerson(personId: string, message: Omit<EmailMessage, "to">): Promise<SendEmailResult | null> {
    const to = await store.findPersonEmail(personId);
    if (!to) {
      console.warn(`[notify] personne ${personId} sans adresse : e-mail non envoyé`);
      return null;
    }
    return sendEmail({ to, ...message });
  }

  return { notify, notifyPerson };
}

import { desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { outboxEmail } from "@/db/schema";

import type { OutboxStore } from "./send-email";

/** Table `outbox_email` : chaque e-mail y est enregistré, envoyé ou non. */
export const outboxStore: OutboxStore = {
  async insert(row) {
    const [created] = await db.insert(outboxEmail).values(row).returning({ id: outboxEmail.id });
    return created;
  },
  async update(id, patch) {
    await db.update(outboxEmail).set(patch).where(eq(outboxEmail.id, id));
  },
};

export function listOutboxEmails(limit = 100) {
  return db.query.outboxEmail.findMany({ orderBy: desc(outboxEmail.createdAt), limit });
}

export function getOutboxEmail(id: string) {
  return db.query.outboxEmail.findFirst({ where: eq(outboxEmail.id, id) });
}

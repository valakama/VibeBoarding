import { eq } from "drizzle-orm";

import { db } from "@/db";
import { notification, person, user } from "@/db/schema";
import { sendEmail } from "@/lib/email";

import { createNotifier, type NotifierStore } from "./notify";

export type { NotifyInput, NotifyResult } from "./notify";

const store: NotifierStore = {
  async insertNotification(row) {
    const [created] = await db.insert(notification).values(row).returning({ id: notification.id });
    return created;
  },
  async findUserEmail(userId) {
    const found = await db.query.user.findFirst({ where: eq(user.id, userId), columns: { email: true } });
    return found?.email ?? null;
  },
  async findPersonEmail(personId) {
    const found = await db.query.person.findFirst({ where: eq(person.id, personId), columns: { email: true } });
    return found?.email ?? null;
  },
};

export const { notify, notifyPerson } = createNotifier({ store, sendEmail });

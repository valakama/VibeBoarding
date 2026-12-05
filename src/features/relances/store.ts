import { eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding, reminderLog } from "@/db/schema";
import { notify } from "@/lib/notify";

import type { RemindersDeps, ReminderTarget } from "./relances";

export const remindersDeps: RemindersDeps = {
  async loadTargets(): Promise<ReminderTarget[]> {
    const rows = await db.query.onboarding.findMany({
      where: eq(onboarding.status, "active"),
      columns: { id: true, status: true, onboardeeUserId: true, managerUserId: true },
      with: {
        onboardee: { columns: { name: true } },
        manager: { columns: { name: true } },
        missions: {
          columns: { id: true, title: true, status: true, dueDate: true, stageId: true, position: true },
          with: { stage: { columns: { title: true } } },
        },
      },
    });
    return rows.map(({ onboardee, manager, missions, ...row }) => ({
      ...row,
      onboardeeName: onboardee.name,
      managerName: manager?.name ?? null,
      missions: [...missions]
        .sort((a, b) => a.position - b.position)
        .map(({ stage, ...mission }) => ({ ...mission, stageTitle: stage?.title ?? null })),
    }));
  },
  async loadSent() {
    return db.query.reminderLog.findMany({
      columns: { kind: true, onboardingId: true, missionId: true, sentOn: true },
    });
  },
  async claim(rows) {
    if (rows.length === 0) return 0;
    const inserted = await db.insert(reminderLog).values(rows).onConflictDoNothing().returning({ id: reminderLog.id });
    return inserted.length;
  },
  notify,
};

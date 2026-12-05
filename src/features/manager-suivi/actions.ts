"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { mission } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { notify } from "@/lib/notify";

import {
  remindOnboardee,
  returnDeliverable,
  validateDeliverable,
  type ReviewDeps,
  type ReviewResult,
} from "./review-service";

const DB_DEPS: ReviewDeps = {
  async findMission(missionId) {
    const found = await db.query.mission.findFirst({
      where: eq(mission.id, missionId),
      columns: { id: true, title: true, status: true },
      with: {
        onboarding: {
          columns: { managerUserId: true, onboardeeUserId: true },
          with: { onboardee: { columns: { name: true } } },
        },
      },
    });
    if (!found) return null;
    const { onboarding, ...rest } = found;
    return {
      ...rest,
      managerUserId: onboarding.managerUserId,
      onboardeeUserId: onboarding.onboardeeUserId,
      onboardeeName: onboarding.onboardee.name,
    };
  },
  async updateMission(missionId, patch) {
    await db.update(mission).set(patch).where(eq(mission.id, missionId));
  },
  notify,
  now: () => new Date(),
};

async function run(action: (actor: Awaited<ReturnType<typeof requireRole>>) => Promise<ReviewResult>) {
  const actor = await requireRole("manager", "admin");
  const result = await action(actor);
  if (result.ok) revalidatePath("/manager");
  return result;
}

export async function validateDeliverableAction(missionId: string): Promise<ReviewResult> {
  return run((actor) => validateDeliverable({ missionId, actor, deps: DB_DEPS }));
}

export async function returnDeliverableAction(missionId: string, comment: string): Promise<ReviewResult> {
  return run((actor) => returnDeliverable({ missionId, comment, actor, deps: DB_DEPS }));
}

export async function remindOnboardeeAction(missionId: string): Promise<ReviewResult> {
  return run((actor) => remindOnboardee({ missionId, actor, deps: DB_DEPS }));
}

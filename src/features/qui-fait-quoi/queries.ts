import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { onboarding, stage } from "@/db/schema";
import type { CurrentUser } from "@/lib/auth/session";

import {
  buildBuddyViewModel,
  buildContactRows,
  buildOrgTreeViewModel,
  type BuddyViewModel,
  type ContactRow,
  type OrgTreeViewModel,
} from "./model";

export type QuiFaitQuoiData = {
  tree: OrgTreeViewModel;
  contacts: ContactRow[];
};

/** Charge les données du mini-organigramme et des contacts pour l'onboardé. */
export async function getQuiFaitQuoiData(
  user: Pick<CurrentUser, "personId" | "teamId">,
): Promise<QuiFaitQuoiData> {
  const people = await db.query.person.findMany({
    columns: {
      id: true,
      fullName: true,
      jobTitle: true,
      teamId: true,
      managerPersonId: true,
      contactTopics: true,
    },
  });

  const tree = buildOrgTreeViewModel({
    people,
    currentPersonId: user.personId,
    teamId: user.teamId,
  });

  const contacts = buildContactRows({
    people,
    managerPersonId: tree.manager?.id ?? null,
    teamId: user.teamId,
  });

  return { tree, contacts };
}

/** Charge le buddy principal et les référents des missions de l'étape en cours. */
export async function getBuddyDataForUser(userId: string): Promise<BuddyViewModel> {
  const row = await db.query.onboarding.findFirst({
    columns: { id: true },
    with: {
      buddy: {
        columns: { id: true, fullName: true, jobTitle: true, email: true },
      },
      stages: {
        columns: { id: true, period: true, position: true },
        orderBy: [asc(stage.position)],
      },
      missions: {
        columns: { id: true, stageId: true, position: true, title: true, status: true },
        with: {
          referent: { columns: { id: true, fullName: true, jobTitle: true } },
        },
      },
    },
    where: eq(onboarding.onboardeeUserId, userId),
  });

  if (!row) {
    return { buddy: null, currentStageLabel: null, referents: [] };
  }

  return buildBuddyViewModel({
    buddy: row.buddy,
    stages: row.stages,
    missions: row.missions,
  });
}

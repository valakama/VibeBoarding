import { and, eq, ne } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { onboarding } from "@/db/schema";
import type { IsoDate } from "@/lib/domain";

import type { PendingValidation } from "./PendingValidationsList";
import type { RecentFeedback } from "./RecentFeedbackList";
import { formatShortDate, lateMissionRows, sortRecentFeedback, type LateMissionRow, type SuiviMission } from "./suivi";

export type ManagerSuivi = {
  pending: PendingValidation[];
  late: LateMissionRow[];
  feedback: RecentFeedback[];
};

const RECENT_FEEDBACK_LIMIT = 5;

async function loadTeamOnboardings(managerUserId: string) {
  return db.query.onboarding.findMany({
    where: and(eq(onboarding.managerUserId, managerUserId), ne(onboarding.status, "completed")),
    columns: { id: true },
    with: {
      onboardee: { columns: { name: true } },
      missions: {
        columns: {
          id: true,
          title: true,
          kind: true,
          status: true,
          dueDate: true,
          deliverableUrl: true,
          deliverableNote: true,
          submittedAt: true,
        },
      },
      feedbacks: {
        columns: { id: true, useful: true, comment: true, createdAt: true },
        with: { mission: { columns: { title: true } } },
      },
    },
  });
}

type TeamOnboarding = Awaited<ReturnType<typeof loadTeamOnboardings>>[number];
type TeamMission = TeamOnboarding["missions"][number] & { onboardeeName: string };

function pendingValidations(missions: readonly TeamMission[]): PendingValidation[] {
  return missions
    .filter((mission) => mission.status === "submitted")
    .sort((a, b) => (a.submittedAt?.getTime() ?? 0) - (b.submittedAt?.getTime() ?? 0))
    .map((mission) => ({
      id: mission.id,
      title: mission.title,
      onboardeeName: mission.onboardeeName,
      deliverableUrl: mission.deliverableUrl,
      deliverableNote: mission.deliverableNote,
      submittedLabel: mission.submittedAt ? formatShortDate(mission.submittedAt) : null,
    }));
}

function recentFeedback(onboardings: readonly TeamOnboarding[]): RecentFeedback[] {
  const all = onboardings.flatMap((o) =>
    o.feedbacks.map((feedback) => ({ ...feedback, onboardeeName: o.onboardee.name })),
  );
  return sortRecentFeedback(all, RECENT_FEEDBACK_LIMIT).map((feedback) => ({
    id: feedback.id,
    useful: feedback.useful,
    comment: feedback.comment,
    missionTitle: feedback.mission.title,
    onboardeeName: feedback.onboardeeName,
    dateLabel: formatShortDate(feedback.createdAt),
  }));
}

/** Livrables à valider, retards et retours des onboardés suivis par ce manager (une requête par rendu). */
export const loadManagerSuivi = cache(async (managerUserId: string, today: IsoDate): Promise<ManagerSuivi> => {
  const onboardings = await loadTeamOnboardings(managerUserId);
  const missions: TeamMission[] = onboardings.flatMap((o) =>
    o.missions.map((mission) => ({ ...mission, onboardeeName: o.onboardee.name })),
  );
  return {
    pending: pendingValidations(missions),
    late: lateMissionRows(missions satisfies SuiviMission[], today),
    feedback: recentFeedback(onboardings),
  };
});

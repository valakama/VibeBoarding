import type { MissionStatus, Role } from "@/db/schema";
import { canReview } from "@/lib/domain";
import type { NotifyInput } from "@/lib/notify";

import { DeliverableReturnedEmail, deliverableReturnedSubject } from "./emails/DeliverableReturnedEmail";
import { EncouragementEmail, encouragementSubject } from "./emails/EncouragementEmail";
import { validateReturnComment } from "./suivi";

/** Ce que le suivi manager lit d'une mission avant d'agir dessus. */
export type ReviewMission = {
  id: string;
  title: string;
  status: MissionStatus;
  managerUserId: string | null;
  onboardeeUserId: string;
  onboardeeName: string;
};

export type MissionPatch =
  | { status: "done"; validatedAt: Date; completedAt: Date }
  | { status: "returned"; managerComment: string };

export type ReviewDeps = {
  findMission(missionId: string): Promise<ReviewMission | null>;
  updateMission(missionId: string, patch: MissionPatch): Promise<void>;
  notify(userId: string, input: NotifyInput): Promise<unknown>;
  now(): Date;
};

export type ReviewActor = { id: string; name: string; role: Role };

export type ReviewResult = { ok: true } | { ok: false; error: string };

type ReviewArgs = { missionId: string; actor: ReviewActor; deps: ReviewDeps };

const NOT_FOUND: ReviewResult = { ok: false, error: "Mission introuvable." };
const NOT_PENDING: ReviewResult = { ok: false, error: "Ce livrable n'attend plus de validation." };

function missionPath(missionId: string): string {
  return `/missions/${missionId}`;
}

function missionUrl(missionId: string): string {
  const appUrl = (process.env.APP_URL || "http://localhost:3000").replace(/\/+$/, "");
  return `${appUrl}${missionPath(missionId)}`;
}

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

/** La mission, si l'acteur suit son onboardé (un admin voit toutes les équipes). */
async function findOwnMission({ missionId, actor, deps }: ReviewArgs): Promise<ReviewMission | null> {
  const mission = await deps.findMission(missionId);
  if (!mission) return null;
  if (actor.role !== "admin" && mission.managerUserId !== actor.id) return null;
  return mission;
}

export async function validateDeliverable(args: ReviewArgs): Promise<ReviewResult> {
  const mission = await findOwnMission(args);
  if (!mission) return NOT_FOUND;
  if (!canReview(mission)) return NOT_PENDING;

  const { actor, deps } = args;
  const now = deps.now();
  await deps.updateMission(mission.id, { status: "done", validatedAt: now, completedAt: now });
  await deps.notify(mission.onboardeeUserId, {
    kind: "deliverable_validated",
    title: "Livrable validé",
    body: `${actor.name} a validé « ${mission.title} ».`,
    href: missionPath(mission.id),
  });
  return { ok: true };
}

export async function returnDeliverable(args: ReviewArgs & { comment: string }): Promise<ReviewResult> {
  const checked = validateReturnComment(args.comment);
  if (!checked.ok) return checked;

  const mission = await findOwnMission(args);
  if (!mission) return NOT_FOUND;
  if (!canReview(mission)) return NOT_PENDING;

  const { actor, deps } = args;
  await deps.updateMission(mission.id, { status: "returned", managerComment: checked.comment });
  await deps.notify(mission.onboardeeUserId, {
    kind: "deliverable_returned",
    title: "Livrable à reprendre",
    body: checked.comment,
    href: missionPath(mission.id),
    email: {
      subject: deliverableReturnedSubject(actor.name, mission.title),
      react: DeliverableReturnedEmail({
        onboardeeFirstName: firstName(mission.onboardeeName),
        managerName: actor.name,
        missionTitle: mission.title,
        comment: checked.comment,
        missionUrl: missionUrl(mission.id),
      }),
    },
  });
  return { ok: true };
}

export async function remindOnboardee(args: ReviewArgs): Promise<ReviewResult> {
  const mission = await findOwnMission(args);
  if (!mission) return NOT_FOUND;
  if (mission.status === "done") return { ok: false, error: "Cette mission est déjà terminée." };

  const { actor, deps } = args;
  await deps.notify(mission.onboardeeUserId, {
    kind: "reminder",
    title: "Petit coup de pouce",
    body: `${actor.name} t'encourage à boucler « ${mission.title} ».`,
    href: missionPath(mission.id),
    email: {
      subject: encouragementSubject(mission.title),
      react: EncouragementEmail({
        onboardeeFirstName: firstName(mission.onboardeeName),
        managerName: actor.name,
        missionTitle: mission.title,
        missionUrl: missionUrl(mission.id),
      }),
    },
  });
  return { ok: true };
}

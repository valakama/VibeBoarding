import type { MissionKind, MissionStatus } from "@/db/schema";
import { lateWorkingDays, TIME_ZONE, type IsoDate } from "@/lib/domain";

/** Mission d'un onboardé de l'équipe, telle que la lit le suivi manager. */
export type SuiviMission = {
  id: string;
  title: string;
  kind: MissionKind;
  status: MissionStatus;
  dueDate: IsoDate | null;
  onboardeeName: string;
};

export type LateMissionRow = {
  id: string;
  title: string;
  onboardeeName: string;
  /** « +5 j » : jours ouvrés de retard. */
  lateLabel: string;
  /** « mission d'équipe » ou « mission personnelle ». */
  kindLabel: string;
};

/** Nombre de missions en retard visibles avant « Voir les N missions en retard ». */
export const VISIBLE_LATE_COUNT = 3;

const KIND_PHRASES: Record<MissionKind, string> = {
  team: "mission d'équipe",
  personal: "mission personnelle",
};

/** Seules les missions qui attendent l'onboardé comptent : un livrable déposé attend le manager. */
const AWAITING_ONBOARDEE: readonly MissionStatus[] = ["todo", "returned"];

/** Missions en retard de l'équipe, du plus gros retard au plus petit. */
export function lateMissionRows(missions: readonly SuiviMission[], today: IsoDate): LateMissionRow[] {
  return missions
    .filter((mission) => AWAITING_ONBOARDEE.includes(mission.status))
    .map((mission) => ({ mission, days: lateWorkingDays(mission, today) }))
    .filter(({ days }) => days > 0)
    .sort((a, b) => b.days - a.days)
    .map(({ mission, days }) => ({
      id: mission.id,
      title: mission.title,
      onboardeeName: mission.onboardeeName,
      lateLabel: `+${days} j`,
      kindLabel: KIND_PHRASES[mission.kind],
    }));
}

export function seeAllLateLabel(count: number): string {
  return `Voir les ${count} missions en retard`;
}

export type ReturnCommentResult = { ok: true; comment: string } | { ok: false; error: string };

/** Renvoyer un livrable demande toujours d'expliquer quoi reprendre. */
export function validateReturnComment(comment: string): ReturnCommentResult {
  const trimmed = comment.trim();
  if (!trimmed) return { ok: false, error: "Explique ce qu'il faut reprendre." };
  return { ok: true, comment: trimmed };
}

const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: TIME_ZONE });

/** « 4 déc. », jour lu à Paris. */
export function formatShortDate(instant: Date): string {
  return shortDate.format(instant);
}

/** Les `limit` retours les plus récents. */
export function sortRecentFeedback<T extends { createdAt: Date }>(feedbacks: readonly T[], limit: number): T[] {
  return [...feedbacks].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, limit);
}

import { TIME_ZONE } from "@/lib/domain";

/** Notification telle que l'affiche la cloche (dates en ISO : elles traversent la frontière client). */
export type NotificationItem = {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  createdAt: string;
  read: boolean;
};

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: TIME_ZONE });

/** « à l'instant », « il y a 5 min », « il y a 2 h », « hier », « il y a 3 j », puis « 12 nov. ». */
export function timeAgo(date: Date, now: Date): string {
  const elapsed = Math.max(0, now.getTime() - date.getTime());
  if (elapsed < MINUTE) return "à l'instant";
  if (elapsed < HOUR) return `il y a ${Math.floor(elapsed / MINUTE)} min`;
  if (elapsed < DAY) return `il y a ${Math.floor(elapsed / HOUR)} h`;
  if (elapsed < 2 * DAY) return "hier";
  if (elapsed < 7 * DAY) return `il y a ${Math.floor(elapsed / DAY)} j`;
  return shortDate.format(date);
}

/** Texte de la pastille rouge : rien à 0, « 9+ » au-delà de 9. */
export function badgeLabel(unread: number): string | null {
  if (unread <= 0) return null;
  return unread > 9 ? "9+" : String(unread);
}

/** Nom accessible du bouton : le nombre de non lues ne se voit pas qu'à la couleur. */
export function bellLabel(unread: number): string {
  if (unread <= 0) return "Notifications";
  return `Notifications, ${unread} ${unread > 1 ? "non lues" : "non lue"}`;
}

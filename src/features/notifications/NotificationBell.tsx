import { getCurrentUser } from "@/lib/auth/session";

import { NotificationPanel } from "./NotificationPanel";
import { loadNotifications } from "./queries";

/** Emplacement de l'en-tête des trois coquilles : la cloche de l'utilisateur connecté. */
export async function NotificationBell() {
  const user = await getCurrentUser();
  if (!user) return null;
  const { items, unread } = await loadNotifications(user.id);
  return <NotificationPanel items={items} unread={unread} now={new Date().toISOString()} />;
}

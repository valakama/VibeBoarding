import { and, count, desc, eq, isNull } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import { notification } from "@/db/schema";

import type { NotificationItem } from "./notifications";

/** Nombre de notifications affichées dans le panneau (le compteur, lui, compte toutes les non lues). */
export const PANEL_LIMIT = 20;

/** Dernières notifications et nombre de non lues ; mis en cache par requête (la cloche est rendue deux fois). */
export const loadNotifications = cache(async (userId: string) => {
  const [rows, [unread]] = await Promise.all([
    db.query.notification.findMany({
      where: eq(notification.userId, userId),
      columns: { id: true, title: true, body: true, href: true, createdAt: true, readAt: true },
      orderBy: [desc(notification.createdAt)],
      limit: PANEL_LIMIT,
    }),
    db
      .select({ value: count() })
      .from(notification)
      .where(and(eq(notification.userId, userId), isNull(notification.readAt))),
  ]);

  const items: NotificationItem[] = rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    href: row.href,
    createdAt: row.createdAt.toISOString(),
    read: row.readAt !== null,
  }));
  return { items, unread: unread?.value ?? 0 };
});

"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { notification } from "@/db/schema";
import { requireUser } from "@/lib/auth/session";

/** Marque comme lue une notification de l'utilisateur connecté (sans effet sur celles des autres). */
export async function markNotificationReadAction(notificationId: string): Promise<{ ok: true }> {
  const user = await requireUser();
  await db
    .update(notification)
    .set({ readAt: new Date() })
    .where(and(eq(notification.id, notificationId), eq(notification.userId, user.id), isNull(notification.readAt)));
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function markAllNotificationsReadAction(): Promise<{ ok: true }> {
  const user = await requireUser();
  await db
    .update(notification)
    .set({ readAt: new Date() })
    .where(and(eq(notification.userId, user.id), isNull(notification.readAt)));
  revalidatePath("/", "layout");
  return { ok: true };
}

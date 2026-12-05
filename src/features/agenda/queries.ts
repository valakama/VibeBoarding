import { and, asc, eq, gte } from "drizzle-orm";

import { db } from "@/db";
import { calendarEvent, onboarding } from "@/db/schema";

import { buildAgendaItems, type AgendaEventItem } from "./model";

const AGENDA_LIMIT = 6;

/** Charge les prochains événements de l'onboardé connecté. */
export async function getAgendaItemsForUser(
  userId: string,
  now: Date = new Date(),
): Promise<AgendaEventItem[]> {
  const row = await db.query.onboarding.findFirst({
    columns: { id: true },
    where: eq(onboarding.onboardeeUserId, userId),
  });

  if (!row) return [];

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const events = await db.query.calendarEvent.findMany({
    columns: {
      id: true,
      title: true,
      startsAt: true,
      endsAt: true,
      location: true,
    },
    with: {
      mission: { columns: { id: true, title: true } },
    },
    where: and(
      eq(calendarEvent.onboardingId, row.id),
      gte(calendarEvent.startsAt, startOfToday),
    ),
    orderBy: [asc(calendarEvent.startsAt)],
    limit: AGENDA_LIMIT,
  });

  return buildAgendaItems(events);
}

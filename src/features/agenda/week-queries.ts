import { and, eq, gte, inArray, lt } from "drizzle-orm";

import { db } from "@/db";
import { calendarEvent, onboarding } from "@/db/schema";
import { addDays, type IsoDate } from "@/lib/domain";

import type { WeekEventInput } from "./week";

type Viewer = { id: string; role: string };

/** Parcours dont `viewer` voit l'agenda : le sien (onboardé), ceux de ses onboardés (manager), tous (admin). */
function scope(viewer: Viewer) {
  if (viewer.role === "admin") return undefined;
  if (viewer.role === "manager") return eq(onboarding.managerUserId, viewer.id);
  return eq(onboarding.onboardeeUserId, viewer.id);
}

async function visibleOnboardings(viewer: Viewer) {
  const where = scope(viewer);
  return db.query.onboarding.findMany({ where, columns: { id: true }, with: { onboardee: { columns: { name: true } } } });
}

/**
 * Événements de la semaine de `weekStart` visibles par `viewer`. La fenêtre déborde d'un jour
 * de chaque côté : le découpage exact, à l'heure de Paris, est fait par `buildAgendaWeek`.
 */
export async function loadWeekEvents(viewer: Viewer, weekStart: IsoDate): Promise<WeekEventInput[]> {
  const onboardings = await visibleOnboardings(viewer);
  if (onboardings.length === 0) return [];
  const names = new Map(onboardings.map((o) => [o.id, o.onboardee.name]));

  const events = await db.query.calendarEvent.findMany({
    columns: { id: true, title: true, startsAt: true, endsAt: true, location: true, onboardingId: true },
    with: { mission: { columns: { id: true, title: true } } },
    where: and(
      inArray(calendarEvent.onboardingId, [...names.keys()]),
      gte(calendarEvent.startsAt, new Date(`${addDays(weekStart, -1)}T00:00:00Z`)),
      lt(calendarEvent.startsAt, new Date(`${addDays(weekStart, 8)}T00:00:00Z`)),
    ),
  });

  return events.map(({ onboardingId, ...event }) => ({
    ...event,
    mission: event.mission ?? null,
    onboardeeName: viewer.role === "onboardee" ? null : (names.get(onboardingId) ?? null),
  }));
}

import { addDays, isWorkingDay, TIME_ZONE, toIsoDate, type IsoDate } from "@/lib/domain";

export type WeekEventInput = {
  id: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  location: string | null;
  mission: { id: string; title: string } | null;
  /** Renseigné pour le manager et l'admin : à qui est l'événement. */
  onboardeeName: string | null;
};

export type WeekEvent = {
  id: string;
  title: string;
  time: string;
  location: string | null;
  mission: { label: string; href: string } | null;
  onboardeeName: string | null;
};

export type WeekDay = { date: IsoDate; label: string; isToday: boolean; events: WeekEvent[] };

export type AgendaWeek = {
  title: string;
  weekStart: IsoDate;
  previous: IsoDate;
  next: IsoDate;
  days: WeekDay[];
  count: number;
};

/** Jour de la semaine, 0 = lundi … 6 = dimanche. */
function weekdayIndex(day: IsoDate): number {
  return (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7;
}

function mondayOf(day: IsoDate): IsoDate {
  return addDays(day, -weekdayIndex(day));
}

/** Lundi de la semaine en cours ; le week-end, celui de la semaine qui vient. */
export function defaultWeekStart(today: IsoDate): IsoDate {
  return isWorkingDay(today) ? mondayOf(today) : mondayOf(addDays(today, 7));
}

/** `?semaine=YYYY-MM-DD` ramené à son lundi ; invalide ou absent : semaine par défaut. */
export function parseWeekParam(value: string | undefined, today: IsoDate): IsoDate {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return defaultWeekStart(today);
  const parsed = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return defaultWeekStart(today);
  return mondayOf(value);
}

const DAY_LABEL = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const DAY_MONTH = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
const DAY_ONLY = new Intl.DateTimeFormat("fr-FR", { day: "numeric", timeZone: "UTC" });
const TIME = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: TIME_ZONE });

function utcNoon(day: IsoDate): Date {
  return new Date(`${day}T12:00:00Z`);
}

function dayLabel(day: IsoDate): string {
  const raw = DAY_LABEL.format(utcNoon(day));
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function weekTitle(monday: IsoDate): string {
  const friday = addDays(monday, 4);
  const sameMonth = monday.slice(0, 7) === friday.slice(0, 7);
  const from = sameMonth ? DAY_ONLY.format(utcNoon(monday)) : DAY_MONTH.format(utcNoon(monday));
  return `Semaine du ${from} au ${DAY_MONTH.format(utcNoon(friday))}`;
}

function toWeekEvent(event: WeekEventInput): WeekEvent {
  return {
    id: event.id,
    title: event.title,
    time: `${TIME.format(event.startsAt)} – ${TIME.format(event.endsAt)}`,
    location: event.location,
    mission: event.mission ? { label: event.mission.title, href: `/missions/${event.mission.id}` } : null,
    onboardeeName: event.onboardeeName,
  };
}

/** Vue semaine : lundi à vendredi, plus le week-end s'il a des événements ; jours à l'heure de Paris. */
export function buildAgendaWeek(
  events: readonly WeekEventInput[],
  { weekStart, today }: { weekStart: IsoDate; today: IsoDate },
): AgendaWeek {
  const byDay = new Map<IsoDate, WeekEventInput[]>();
  for (const event of [...events].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime())) {
    const day = toIsoDate(event.startsAt);
    byDay.set(day, [...(byDay.get(day) ?? []), event]);
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
    .filter((day) => isWorkingDay(day) || byDay.has(day))
    .map((day) => ({
      date: day,
      label: dayLabel(day),
      isToday: day === today,
      events: (byDay.get(day) ?? []).map(toWeekEvent),
    }));

  return {
    title: weekTitle(weekStart),
    weekStart,
    previous: addDays(weekStart, -7),
    next: addDays(weekStart, 7),
    days,
    count: days.reduce((sum, day) => sum + day.events.length, 0),
  };
}

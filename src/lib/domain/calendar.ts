/** Jour calendaire `YYYY-MM-DD`, comme les colonnes `date` du schéma (`arrivalDate`, `dueDate`, `sentOn`). */
export type IsoDate = string;

/** Fuseau de l'entreprise : « aujourd'hui » et les jours de fin de mission se lisent à Paris. */
export const TIME_ZONE = "Europe/Paris";

const DAY_MS = 86_400_000;

const parisDay = new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Jour (à Paris) d'un instant. `toIsoDate(new Date())` donne la date du jour à passer aux règles. */
export function toIsoDate(instant: Date): IsoDate {
  const parts = Object.fromEntries(parisDay.formatToParts(instant).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function toUtcTime(date: IsoDate): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function fromUtcTime(time: number): IsoDate {
  return new Date(time).toISOString().slice(0, 10);
}

export function addDays(date: IsoDate, days: number): IsoDate {
  return fromUtcTime(toUtcTime(date) + days * DAY_MS);
}

/** Jours calendaires de `from` à `to` (négatif si `to` est avant `from`). */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return (toUtcTime(to) - toUtcTime(from)) / DAY_MS;
}

/** Lundi à vendredi (les jours fériés ne sont pas gérés). */
export function isWorkingDay(date: IsoDate): boolean {
  const weekday = new Date(toUtcTime(date)).getUTCDay();
  return weekday !== 0 && weekday !== 6;
}

/**
 * Jours ouvrés de `from` inclus à `to` exclu : du vendredi au lundi, 1 ; du samedi au lundi, 0.
 * Négatif si `to` est avant `from`.
 */
export function workingDaysBetween(from: IsoDate, to: IsoDate): number {
  if (to < from) return -workingDaysBetween(to, from);
  let count = 0;
  for (let day = from; day < to; day = addDays(day, 1)) {
    if (isWorkingDay(day)) count++;
  }
  return count;
}

/** Le jour lui-même s'il est ouvré, sinon le dernier jour ouvré avant lui. */
export function rollBackToWorkingDay(date: IsoDate): IsoDate {
  let day = date;
  while (!isWorkingDay(day)) day = addDays(day, -1);
  return day;
}

export function latestDate(dates: readonly IsoDate[]): IsoDate | null {
  return dates.reduce<IsoDate | null>((latest, date) => (latest === null || date > latest ? date : latest), null);
}

/** 1 le jour de l'arrivée, 4 le 4e jour ; avant l'arrivée, -3 trois jours avant (jamais 0). */
export function dayNumber(arrivalDate: IsoDate, today: IsoDate): number {
  const days = daysBetween(arrivalDate, today);
  return days >= 0 ? days + 1 : days;
}

/** « Jour 4 », ou « J-3 » avant l'arrivée. */
export function formatDayNumber(day: number): string {
  return day > 0 ? `Jour ${day}` : `J-${-day}`;
}

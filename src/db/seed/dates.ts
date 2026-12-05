// Toutes les dates du seed sont relatives au jour où il est lancé.

/** Minuit (heure locale) du jour donné. */
export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

/**
 * Ajoute `n` jours ouvrés (lundi à vendredi). `n` peut être négatif.
 * Avec `n = 0`, un jour de week-end est ramené au lundi suivant.
 */
export function addBusinessDays(d: Date, n: number): Date {
  let r = new Date(d);
  if (n === 0) {
    while (isWeekend(r)) r = addDays(r, 1);
    return r;
  }
  const step = n > 0 ? 1 : -1;
  let left = Math.abs(n);
  while (left > 0) {
    r = addDays(r, step);
    if (!isWeekend(r)) left--;
  }
  return r;
}

/** Même jour, à l'heure locale `hh:mm`. */
export function at(d: Date, hh: number, mm = 0): Date {
  const r = startOfDay(d);
  r.setHours(hh, mm, 0, 0);
  return r;
}

/** Format `YYYY-MM-DD` (colonnes `date`). */
export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addHours(d: Date, n: number): Date {
  return new Date(d.getTime() + n * 3_600_000);
}

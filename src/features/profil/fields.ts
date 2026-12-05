// Champs du profil, préférences d'apprentissage et origines (badges) : partagés serveur et client.

/** Champs du profil remplis à partir du CV (ou à la main). */
export const PROFILE_FIELDS = [
  "firstName",
  "lastName",
  "city",
  "languages",
  "yearsOfExperience",
  "education",
  "lastPosition",
  "skills",
] as const;
export type ProfileField = (typeof PROFILE_FIELDS)[number];

export const LEARNING_PREFERENCES = [
  "Lire de la doc",
  "Pair programming",
  "Vidéos courtes",
  "Échanges en 1:1",
] as const;

/** Valeurs saisies dans le formulaire (et enregistrées dans `profile`). */
export type ProfileValues = {
  firstName: string;
  lastName: string;
  city: string;
  languages: string[];
  yearsOfExperience: number | null;
  education: string;
  lastPosition: string;
  skills: string[];
  learningPreferences: string[];
  threeMonthGoals: string;
};

export const EMPTY_PROFILE: ProfileValues = {
  firstName: "",
  lastName: "",
  city: "",
  languages: [],
  yearsOfExperience: null,
  education: "",
  lastPosition: "",
  skills: [],
  learningPreferences: [],
  threeMonthGoals: "",
};

/**
 * Origine d'un champ, telle que stockée dans `profile.field_origins` :
 * `cv` (extrait), `verify:<raison>` (extrait mais douteux), `manual` (saisi), `edited` (corrigé).
 * Un champ vide n'a pas d'origine : il est « À compléter ».
 */
export type StoredOrigin = "cv" | "manual" | "edited" | `verify:${string}`;
export type StoredOrigins = Partial<Record<ProfileField, StoredOrigin>>;

export type Badge =
  | { kind: "cv" }
  | { kind: "verify"; reason: string }
  | { kind: "todo" }
  | { kind: "none" };

export function isEmptyValue(value: ProfileValues[ProfileField]): boolean {
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === "number") return false;
  return value === null || value.trim() === "";
}

/** Badge affiché à côté d'un champ, d'après sa valeur et son origine. */
export function badgeFor(field: ProfileField, values: ProfileValues, origins: StoredOrigins): Badge {
  if (isEmptyValue(values[field])) return { kind: "todo" };
  const origin = origins[field];
  if (origin === "cv") return { kind: "cv" };
  if (origin?.startsWith("verify:")) return { kind: "verify", reason: origin.slice("verify:".length) };
  return { kind: "none" };
}

export type OriginCounts = { prefilled: number; toVerify: number; toComplete: number };

/** Compteurs de la carte du CV. */
export function countOrigins(values: ProfileValues, origins: StoredOrigins): OriginCounts {
  const counts: OriginCounts = { prefilled: 0, toVerify: 0, toComplete: 0 };
  for (const field of PROFILE_FIELDS) {
    const badge = badgeFor(field, values, origins);
    if (badge.kind === "cv") counts.prefilled += 1;
    if (badge.kind === "verify") counts.toVerify += 1;
    if (badge.kind === "todo") counts.toComplete += 1;
  }
  return counts;
}

function sameValue(a: ProfileValues[ProfileField], b: ProfileValues[ProfileField]): boolean {
  if (Array.isArray(a) && Array.isArray(b)) return a.join("\u0000") === b.join("\u0000");
  return a === b;
}

/** Nouvelles origines après une saisie : un champ modifié devient `edited` (s'il venait du CV) ou `manual`. */
export function nextOrigins(previous: ProfileValues, submitted: ProfileValues, origins: StoredOrigins): StoredOrigins {
  const next: StoredOrigins = {};
  for (const field of PROFILE_FIELDS) {
    const origin = origins[field];
    if (isEmptyValue(submitted[field])) continue;
    if (sameValue(previous[field], submitted[field]) && origin) {
      next[field] = origin;
      continue;
    }
    next[field] = origin && origin !== "manual" ? "edited" : "manual";
  }
  return next;
}

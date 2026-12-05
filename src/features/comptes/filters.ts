import type { Role } from "@/db/schema";
import { ROLE_LABELS } from "@/lib/domain";

export type AccountFilters = { role: Role | null; teamId: string | null };

const ROLES = Object.keys(ROLE_LABELS) as Role[];

/** Filtres de la liste, lus dans l'URL (`?role=manager&equipe=<id>`). */
export function parseAccountFilters(params: { [key: string]: string | string[] | undefined }): AccountFilters {
  const role = typeof params.role === "string" && ROLES.includes(params.role as Role) ? (params.role as Role) : null;
  const teamId = typeof params.equipe === "string" && params.equipe ? params.equipe : null;
  return { role, teamId };
}

export function accountFiltersQuery({ role, teamId }: AccountFilters): string {
  const query = new URLSearchParams();
  if (role) query.set("role", role);
  if (teamId) query.set("equipe", teamId);
  const text = query.toString();
  return text ? `?${text}` : "";
}

export const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }));

"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";

import type { Role } from "@/db/schema";

import { accountFiltersQuery, ROLE_OPTIONS, type AccountFilters } from "./filters";
import type { TeamOption } from "./queries";

const SELECT_WRAPPER = "flex h-11 items-center gap-2 rounded-full border bg-card pr-1.5 pl-4 text-sm font-semibold";
const SELECT = "h-9 rounded-full border-0 bg-transparent font-semibold text-foreground";

/** Filtres par rôle et par équipe : ils vivent dans l'URL (`?role=&equipe=`). */
export function AccountFiltersBar({ filters, teams }: { filters: AccountFilters; teams: TeamOption[] }) {
  const router = useRouter();
  const roleId = useId();
  const teamId = useId();
  const go = (next: AccountFilters) => router.push(`/admin/comptes${accountFiltersQuery(next)}`);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <label htmlFor={roleId} className={SELECT_WRAPPER}>
        Rôle
        <select
          id={roleId}
          value={filters.role ?? ""}
          onChange={(e) => go({ ...filters, role: (e.target.value || null) as Role | null })}
          className={SELECT}
        >
          <option value="">Tous</option>
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label htmlFor={teamId} className={SELECT_WRAPPER}>
        Équipe
        <select
          id={teamId}
          value={filters.teamId ?? ""}
          onChange={(e) => go({ ...filters, teamId: e.target.value || null })}
          className={SELECT}
        >
          <option value="">Toutes</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

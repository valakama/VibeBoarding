"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { InitialsAvatar } from "@/components/vb/initials-avatar";
import { ProgressBar } from "@/components/vb/progress-bar";

import { filterByName, type MissionCounts, type OnboardeeRow } from "./dashboard";
import { OnboardeeStatusBadge } from "./OnboardeeStatusBadge";

const arrivalFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

function formatArrival(date: string | null): string {
  return date ? arrivalFormat.format(new Date(`${date}T00:00:00Z`)) : "—";
}

function MissionsSummary({ missions }: { missions: MissionCounts | null }) {
  if (!missions) return <span className="text-muted-foreground">—</span>;
  return (
    <div className="flex flex-col text-[13px] leading-snug">
      <span className="text-status-done-fg">{missions.done} terminées</span>
      <span className="text-status-progress-fg">{missions.inProgress} en cours</span>
      {missions.late > 0 ? <span className="font-semibold text-status-late-fg">{missions.late} en retard</span> : null}
    </div>
  );
}

function OnboardeeLine({ row }: { row: OnboardeeRow }) {
  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-3">
          <InitialsAvatar name={row.name} size="sm" />
          <div className="flex flex-col">
            <span className="font-semibold">{row.name}</span>
            {row.jobTitle ? <span className="text-[13px] text-muted-foreground">{row.jobTitle}</span> : null}
          </div>
        </div>
      </TableCell>
      <TableCell className="text-muted-foreground">{formatArrival(row.arrivalDate)}</TableCell>
      <TableCell>
        <OnboardeeStatusBadge id={row.id} status={row.status} />
      </TableCell>
      <TableCell>{row.stageTitle ?? <span className="text-muted-foreground">—</span>}</TableCell>
      <TableCell className="min-w-36">
        {row.progress === null ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <ProgressBar value={row.progress} label={`Avancement de ${row.name}`} size="sm" showValue />
        )}
      </TableCell>
      <TableCell>
        <MissionsSummary missions={row.missions} />
      </TableCell>
      <TableCell className="text-right">
        <Link
          href={`/manager/onboardes/${row.id}`}
          aria-label={`Voir ${row.name}`}
          className={buttonVariants({ variant: "outline", size: "sm", className: "rounded-full" })}
        >
          Voir
        </Link>
      </TableCell>
    </TableRow>
  );
}

/** Tableau des onboardés du manager, filtrable par nom. */
export function OnboardeesTableView({ rows }: { rows: readonly OnboardeeRow[] }) {
  const [query, setQuery] = useState("");
  const visible = filterByName(rows, query);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-xs">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          type="search"
          aria-label="Rechercher un onboardé"
          placeholder="Rechercher un onboardé"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="pl-9"
        />
      </div>
      {visible.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun onboardé ne correspond à « {query.trim()} ».</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Onboardé</TableHead>
              <TableHead>Arrivée</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Étape du parcours</TableHead>
              <TableHead>Avancement</TableHead>
              <TableHead>Missions</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((row) => (
              <OnboardeeLine key={row.id} row={row} />
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

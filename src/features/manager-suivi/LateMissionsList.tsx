"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/vb/status-pill";

import { remindOnboardeeAction } from "./actions";
import { seeAllLateLabel, VISIBLE_LATE_COUNT, type LateMissionRow } from "./suivi";

function LateMissionItem({ row }: { row: LateMissionRow }) {
  const [isPending, startTransition] = useTransition();

  function remind() {
    startTransition(async () => {
      const result = await remindOnboardeeAction(row.id);
      if (result.ok) toast.success("Relance envoyée");
      else toast.error(result.error);
    });
  }

  return (
    <li className="flex items-center gap-3.5 border-t py-3.5">
      <StatusPill status="late">{row.lateLabel}</StatusPill>
      <span className="flex min-w-0 flex-1 flex-col">
        <strong className="font-semibold">{row.title}</strong>
        <span className="text-[13px] text-muted-foreground">
          {row.onboardeeName} · {row.kindLabel}
        </span>
      </span>
      <Button
        type="button"
        variant="outline"
        className="h-10 rounded-full bg-card px-3.5 font-semibold"
        onClick={remind}
        disabled={isPending}
      >
        Relancer
      </Button>
    </li>
  );
}

export function LateMissionsList({ rows }: { rows: readonly LateMissionRow[] }) {
  const [expanded, setExpanded] = useState(false);

  if (rows.length === 0) {
    return <p className="text-sm text-muted-foreground">Aucune mission en retard. Bravo à l&apos;équipe !</p>;
  }

  const visible = expanded ? rows : rows.slice(0, VISIBLE_LATE_COUNT);
  const canExpand = !expanded && rows.length > VISIBLE_LATE_COUNT;

  return (
    <>
      <ul className="flex flex-col">
        {visible.map((row) => (
          <LateMissionItem key={row.id} row={row} />
        ))}
      </ul>
      {canExpand ? (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="w-fit text-sm font-semibold text-primary hover:underline"
        >
          {seeAllLateLabel(rows.length)}
        </button>
      ) : null}
    </>
  );
}

"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/vb/empty-state";
import { SectionCard } from "@/components/vb/section-card";
import type { SourceProvider } from "@/db/schema";
import { connectionMeta } from "@/features/admin-config/sources";
import { SOURCE_PROVIDER_LABELS } from "@/lib/domain";
import { cn } from "@/lib/utils";

import { addTeamSourceAction, removeTeamSourceAction } from "./actions";
import {
  catalogForTeam,
  isCatalogEntryAdded,
  type TeamSourceCatalogEntry,
} from "./catalog";
import type { TeamConnectionView } from "./queries";
import { TeamSourceTree } from "./TeamSourceTree";

const MARKS: Record<SourceProvider, string> = {
  notion: "N",
  slack: "S",
  drive: "D",
  calendar: "C",
  confluence: "Co",
};

function TeamSourceRow({
  connection,
  now,
  isPending,
  onRemove,
}: {
  connection: TeamConnectionView;
  now: Date;
  isPending: boolean;
  onRemove: (id: string, label: string) => void;
}) {
  const providerName = SOURCE_PROVIDER_LABELS[connection.provider];
  const displayName = connection.summary ?? providerName;
  const connected = connection.status === "connected";

  return (
    <li className="flex flex-col gap-3 border-t border-border py-4 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className={cn(
            "grid size-[42px] flex-none place-items-center rounded-xl font-extrabold",
            connected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {MARKS[connection.provider]}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <strong className="font-semibold">
            {displayName}{" "}
            <span className="text-xs font-normal text-muted-foreground">({providerName})</span>
          </strong>
          <span
            className={cn(
              "text-[13px]",
              connected ? "text-status-done-fg" : "text-muted-foreground",
            )}
          >
            {connectionMeta(connection, now)}
          </span>
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Retirer la source ${displayName}`}
          disabled={isPending}
          onClick={() => onRemove(connection.id, displayName)}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      {connected && connection.items.length > 0 ? (
        <TeamSourceTree sourceName={displayName} items={connection.items} />
      ) : null}
    </li>
  );
}

function AddSourceDialog({
  open,
  onOpenChange,
  teamName,
  catalog,
  connections,
  isPending,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamName: string;
  catalog: readonly TeamSourceCatalogEntry[];
  connections: readonly TeamConnectionView[];
  isPending: boolean;
  onAdd: (entry: TeamSourceCatalogEntry) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Ajouter une source pour l&apos;équipe {teamName}</DialogTitle>
          <DialogDescription>
            Ces sources ne seront lues par l&apos;IA que pour les nouveaux arrivants de ton équipe.
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col divide-y">
          {catalog.map((entry) => {
            const added = isCatalogEntryAdded(entry, connections);
            return (
              <li key={entry.key} className="flex items-start justify-between gap-3 py-3 first:pt-0">
                <div className="flex min-w-0 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-9 flex-none place-items-center rounded-lg bg-secondary text-xs font-extrabold text-secondary-foreground"
                  >
                    {MARKS[entry.provider]}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground">{entry.title}</p>
                    <p className="text-xs text-muted-foreground">{entry.description}</p>
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant={added ? "outline" : "default"}
                  disabled={added || isPending}
                  onClick={() => onAdd(entry)}
                  className="shrink-0 rounded-full"
                >
                  {added ? "Ajoutée" : "Ajouter"}
                </Button>
              </li>
            );
          })}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function TeamSourcesList({
  connections,
  now,
  isPending,
  onOpenAdd,
  onRemove,
}: {
  connections: readonly TeamConnectionView[];
  now: Date;
  isPending: boolean;
  onOpenAdd: () => void;
  onRemove: (id: string, label: string) => void;
}) {
  if (connections.length === 0) {
    return (
      <EmptyState
        title="Aucune source d'équipe pour l'instant"
        action={
          <Button type="button" className="rounded-full" onClick={onOpenAdd}>
            <Plus className="size-4" />
            Ajouter une source
          </Button>
        }
      >
        Connecte un espace Notion ou un canal Slack propre à ton équipe pour enrichir les parcours
        générés par l&apos;IA.
      </EmptyState>
    );
  }

  return (
    <ul className="flex flex-col" aria-label="Sources d'équipe connectées">
      {connections.map((conn) => (
        <TeamSourceRow
          key={conn.id}
          connection={conn}
          now={now}
          isPending={isPending}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

export function TeamSourcesManager({
  teamName,
  connections,
  nowIso,
}: {
  teamName: string;
  connections: TeamConnectionView[];
  nowIso: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const catalog = catalogForTeam(teamName);
  const now = new Date(nowIso);

  const runAction = (
    fn: () => Promise<{ ok: true } | { ok: false; error: string }>,
    msg: string,
    closeModal = false,
  ) => {
    startTransition(async () => {
      const res = await fn();
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(msg);
      if (closeModal) setOpen(false);
      router.refresh();
    });
  };

  return (
    <SectionCard
      id="sources-equipe"
      title={`Sources de l'équipe ${teamName}`}
      action={
        <Button type="button" size="sm" className="rounded-full" onClick={() => setOpen(true)}>
          <Plus className="size-4" />
          Ajouter une source
        </Button>
      }
    >
      <p className="-mt-2 text-[13px] text-muted-foreground">
        S&apos;ajoutent aux sources d&apos;entreprise uniquement pour les onboardés de l&apos;équipe{" "}
        {teamName}.
      </p>
      <TeamSourcesList
        connections={connections}
        now={now}
        isPending={isPending}
        onOpenAdd={() => setOpen(true)}
        onRemove={(id, label) =>
          runAction(() => removeTeamSourceAction(id), `Source « ${label} » retirée.`)
        }
      />
      <AddSourceDialog
        open={open}
        onOpenChange={setOpen}
        teamName={teamName}
        catalog={catalog}
        connections={connections}
        isPending={isPending}
        onAdd={(entry) =>
          runAction(
            () => addTeamSourceAction(entry.key),
            `Source « ${entry.title} » ajoutée à l'équipe ${teamName}.`,
            true,
          )
        }
      />
    </SectionCard>
  );
}

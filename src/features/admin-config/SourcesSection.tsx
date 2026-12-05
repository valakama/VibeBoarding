import { SectionCard } from "@/components/vb/section-card";
import type { SourceProvider } from "@/db/schema";
import { SOURCE_PROVIDER_LABELS } from "@/lib/domain";
import { cn } from "@/lib/utils";

import { ConnectSourceButton } from "./ConnectSourceButton";
import type { ConnectionView } from "./queries";
import { connectionMeta } from "./sources";
import { SourceTree } from "./SourceTree";

const MARKS: Record<SourceProvider, string> = { notion: "N", slack: "S", drive: "D", calendar: "C", confluence: "Co" };

function SourceRow({ connection, now }: { connection: ConnectionView; now: Date }) {
  const name = SOURCE_PROVIDER_LABELS[connection.provider];
  const connected = connection.status === "connected";
  return (
    <li className="flex flex-col gap-3 border-t border-border py-3.5">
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
          <strong className="font-semibold">{name}</strong>
          <span className={cn("text-[13px]", connected ? "text-status-done-fg" : "text-muted-foreground")}>
            {connectionMeta(connection, now)}
          </span>
        </span>
        {connected ? null : <ConnectSourceButton connectionId={connection.id} sourceName={name} />}
      </div>
      {connected && connection.items.length > 0 ? <SourceTree sourceName={name} items={connection.items} /> : null}
    </li>
  );
}

/** Section « Sources d'information » (ancre `#sources`) avec la sélection fine de chaque source connectée. */
export function SourcesSection({ connections, now }: { connections: ConnectionView[]; now: Date }) {
  return (
    <SectionCard id="sources" title="Sources d'information" className="flex-1 basis-[420px]">
      <p className="-mt-3 text-[13px] text-muted-foreground">Utilisées pour générer les parcours et rattachables aux missions</p>
      <ul className="flex flex-col" aria-label="Sources connectées">
        {connections.map((connection) => (
          <SourceRow key={connection.id} connection={connection} now={now} />
        ))}
      </ul>
    </SectionCard>
  );
}

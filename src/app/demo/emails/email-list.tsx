import Link from "next/link";

import { StatusPill } from "@/components/vb/status-pill";
import type { OutboxStatus } from "@/lib/email";
import { cn } from "@/lib/utils";

import { emailStatus } from "./email-status";

export type InboxEmail = {
  id: string;
  to: string;
  subject: string;
  kind: string;
  status: OutboxStatus;
  createdAt: Date;
};

const DATE_FORMAT = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Europe/Paris",
});

export function EmailList({ emails, selectedId }: { emails: InboxEmail[]; selectedId?: string }) {
  if (emails.length === 0) {
    return <p className="text-muted-foreground text-sm">Aucun e-mail pour l&apos;instant.</p>;
  }
  return (
    <ul aria-label="E-mails" className="flex flex-col gap-1">
      {emails.map((email) => {
        const status = emailStatus(email);
        const selected = email.id === selectedId;
        return (
          <li key={email.id}>
            <Link
              href={`/demo/emails?id=${email.id}`}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "hover:bg-muted flex flex-col gap-1 rounded-xl px-3 py-2.5 transition-colors",
                selected && "bg-accent hover:bg-accent",
              )}
            >
              <span className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-semibold">{email.subject}</span>
                <time dateTime={email.createdAt.toISOString()} className="text-muted-foreground shrink-0 text-xs">
                  {DATE_FORMAT.format(email.createdAt)}
                </time>
              </span>
              <span className="text-muted-foreground flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="truncate">
                  {email.to} · {email.kind}
                </span>
                <StatusPill status={status.pill} size="sm">
                  {status.label}
                </StatusPill>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

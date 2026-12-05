import { SectionCard } from "@/components/vb/section-card";
import { StatusPill, type Status } from "@/components/vb/status-pill";
import type { OnboardingStatus } from "@/db/schema";
import { ONBOARDING_STATUS_LABELS, ROLE_LABELS } from "@/lib/domain";

import type { AccountRow } from "./queries";
import { ResendInvitationButton } from "./ResendInvitationButton";

const PILL: Record<OnboardingStatus, Status> = {
  invited: "pending",
  profile_validated: "todo",
  generating: "todo",
  draft_ready: "todo",
  active: "progress",
  completed: "done",
};

const DATE = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });

function OnboardingCell({ row }: { row: AccountRow }) {
  if (!row.onboarding) return <span className="text-muted-foreground">—</span>;
  const { id, status, managerName } = row.onboarding;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <StatusPill status={PILL[status]} size="sm">
        {ONBOARDING_STATUS_LABELS[status]}
      </StatusPill>
      {managerName ? <span className="text-xs text-muted-foreground">chez {managerName}</span> : null}
      {status === "invited" ? <ResendInvitationButton onboardingId={id} name={row.name} /> : null}
    </div>
  );
}

/** Liste des comptes : nom, e-mail, rôle, équipe, statut d'onboarding, date de création. */
export function AccountsTable({ rows }: { rows: AccountRow[] }) {
  return (
    <SectionCard title={`${rows.length} compte${rows.length > 1 ? "s" : ""}`} className="gap-3.5">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun compte ne correspond à ces filtres.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="text-left text-[13px] text-muted-foreground">
                <th className="py-2 pr-3 font-semibold">Nom</th>
                <th className="px-3 py-2 font-semibold">E-mail</th>
                <th className="px-3 py-2 font-semibold">Rôle</th>
                <th className="px-3 py-2 font-semibold">Équipe</th>
                <th className="px-3 py-2 font-semibold">Onboarding</th>
                <th className="py-2 pl-3 font-semibold">Créé le</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t">
                  <th scope="row" className="py-3.5 pr-3 text-left font-semibold">
                    {row.name}
                  </th>
                  <td className="px-3 py-3.5 text-muted-foreground">{row.email}</td>
                  <td className="px-3 py-3.5">{ROLE_LABELS[row.role]}</td>
                  <td className="px-3 py-3.5">{row.teamName ?? "—"}</td>
                  <td className="px-3 py-3.5">
                    <OnboardingCell row={row} />
                  </td>
                  <td className="py-3.5 pl-3 whitespace-nowrap">{DATE.format(row.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}

import { SectionCard } from "@/components/vb/section-card";
import { requireRole } from "@/lib/auth/session";

import { CompletedOnboardeesView } from "./CompletedOnboardeesView";
import type { OnboardeeRow } from "./dashboard";
import { loadCompletedOnboardings } from "./load-dashboard";
import { OnboardeesTableView } from "./OnboardeesTableView";
import { OnboardeesTabs } from "./OnboardeesTabs";

/** « Mes onboardés » : parcours en cours (reçus de la page, qui calcule aussi les KPI) et parcours terminés. */
export async function OnboardeesTable({ rows }: { rows: readonly OnboardeeRow[] }) {
  const manager = await requireRole("manager");
  const completed = await loadCompletedOnboardings(manager.id);

  return (
    <SectionCard id="onboardes" title="Mes onboardés">
      <OnboardeesTabs
        currentCount={rows.length}
        completedCount={completed.length}
        current={
          rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun onboardé en cours dans ton équipe pour l&apos;instant.</p>
          ) : (
            <OnboardeesTableView rows={rows} />
          )
        }
        completed={<CompletedOnboardeesView rows={completed} />}
      />
    </SectionCard>
  );
}

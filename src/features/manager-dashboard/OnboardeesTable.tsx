import { SectionCard } from "@/components/vb/section-card";

import type { OnboardeeRow } from "./dashboard";
import { OnboardeesTableView } from "./OnboardeesTableView";

export function OnboardeesTable({ rows }: { rows: readonly OnboardeeRow[] }) {
  return (
    <SectionCard id="onboardes" title="Mes onboardés">
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">Aucun onboardé dans ton équipe pour l&apos;instant.</p>
      ) : (
        <OnboardeesTableView rows={rows} />
      )}
    </SectionCard>
  );
}

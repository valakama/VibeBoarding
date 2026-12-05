import { Suspense } from "react";

import { EmptyState } from "@/components/vb/empty-state";
import { PageHeader } from "@/components/vb/page-header";
import { loadManagerTeamSettings } from "@/features/objectifs-tags/queries";
import { TeamObjectivesSection } from "@/features/objectifs-tags/TeamObjectivesSection";
import { TeamTagsSection } from "@/features/objectifs-tags/TeamTagsSection";
import { requireRole } from "@/lib/auth/session";

async function ManagerTeamContent() {
  const user = await requireRole("manager");
  const settings = await loadManagerTeamSettings(user);

  if (!settings) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Mon équipe" subtitle="Objectifs d'équipe et tags de thème." />
        <EmptyState title="Aucune équipe rattachée">
          Demande à un administrateur de te rattacher à une équipe pour gérer ses objectifs et ses
          tags.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Mon équipe"
        subtitle={`Équipe ${settings.teamName} — objectifs d'équipe et tags de thème.`}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TeamObjectivesSection objectives={settings.objectives} />
        <TeamTagsSection tags={settings.tags} />
      </div>
    </div>
  );
}

export default function ManagerTeamPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted/60" aria-busy="true" />}
    >
      <ManagerTeamContent />
    </Suspense>
  );
}

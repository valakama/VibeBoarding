import { Suspense } from "react";

import { EmptyState } from "@/components/vb/empty-state";
import { PageHeader } from "@/components/vb/page-header";
import { loadManagerTeamSources } from "@/features/sources-equipe/queries";
import { TeamSourcesManager } from "@/features/sources-equipe/TeamSourcesManager";
import { requireRole } from "@/lib/auth/session";

async function ManagerSourcesContent() {
  const user = await requireRole("manager");
  const data = await loadManagerTeamSources(user);

  if (!data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Sources de l'équipe" />
        <EmptyState title="Aucune équipe rattachée">
          Demande à un administrateur de te rattacher à une équipe pour gérer ses sources.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Sources de l'équipe"
        subtitle={`Équipe ${data.teamName} — espaces Notion, canaux Slack et dossiers utilisés uniquement pour vos onboardés.`}
      />
      <TeamSourcesManager
        teamName={data.teamName}
        connections={data.connections}
        nowIso={new Date().toISOString()}
      />
    </div>
  );
}

export default function ManagerSourcesPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted/60" aria-busy="true" />}
    >
      <ManagerSourcesContent />
    </Suspense>
  );
}

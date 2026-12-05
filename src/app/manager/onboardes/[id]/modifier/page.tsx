import { notFound } from "next/navigation";

import { EmptyState } from "@/components/vb/empty-state";
import { JourneyEditor } from "@/features/modification-parcours/JourneyEditor";
import { loadJourneyForEdit } from "@/features/modification-parcours/load";
import { requireRole } from "@/lib/auth/session";
import { ONBOARDING_STATUS_LABELS } from "@/lib/domain";

export default async function ManagerOnboardeeEditPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("manager", "admin");
  const { id } = await params;
  const loaded = await loadJourneyForEdit(id, user);
  if (!loaded) notFound();

  if (loaded.status !== "active") {
    return (
      <EmptyState title={`Le parcours de ${loaded.onboardee.name} n'est pas en cours`}>
        Statut du parcours : {ONBOARDING_STATUS_LABELS[loaded.status]}.
      </EmptyState>
    );
  }

  return (
    <JourneyEditor
      onboardee={loaded.onboardee}
      initialDraft={loaded.draft}
      options={loaded.options}
      doneMissionIds={loaded.doneMissionIds}
    />
  );
}

import { notFound } from "next/navigation";

import { EmptyState } from "@/components/vb/empty-state";
import { DraftEditor } from "@/features/brouillon/DraftEditor";
import { loadDraft } from "@/features/brouillon/load-draft";
import { requireRole } from "@/lib/auth/session";
import { ONBOARDING_STATUS_LABELS } from "@/lib/domain";

export default async function ManagerOnboardeeDraftPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("manager", "admin");
  const { id } = await params;
  const loaded = await loadDraft(id, user);
  if (!loaded) notFound();

  if (loaded.status !== "draft_ready") {
    return (
      <EmptyState title={`Pas de brouillon à relire pour ${loaded.onboardee.name}`}>
        Statut du parcours : {ONBOARDING_STATUS_LABELS[loaded.status]}.
      </EmptyState>
    );
  }

  return <DraftEditor onboardee={loaded.onboardee} initialDraft={loaded.draft} options={loaded.options} />;
}

import { notFound } from "next/navigation";
import { Suspense } from "react";

import { journeyAnalysis } from "@/features/fiche-onboarde/fiche";
import { FicheHeader } from "@/features/fiche-onboarde/FicheHeader";
import { JourneyAnalysisCard } from "@/features/fiche-onboarde/JourneyAnalysisCard";
import { JourneyProgressCard } from "@/features/fiche-onboarde/JourneyProgressCard";
import { loadFiche } from "@/features/fiche-onboarde/load-fiche";
import { OnboardeeCommentsCard } from "@/features/fiche-onboarde/OnboardeeCommentsCard";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

type Params = { params: Promise<{ id: string }> };

async function Fiche({ params }: Params) {
  const user = await requireRole("manager", "admin");
  const { id } = await params;
  const fiche = await loadFiche(id, user);
  if (!fiche) notFound();

  const today = toIsoDate(new Date());
  return (
    <>
      <FicheHeader fiche={fiche} today={today} />
      {fiche.status === "completed" ? (
        <JourneyAnalysisCard
          analysis={journeyAnalysis({ stages: fiche.stages, arrivalDate: fiche.arrivalDate, completedAt: fiche.completedAt })}
        />
      ) : null}
      <JourneyProgressCard stages={fiche.stages} today={today} />
      <OnboardeeCommentsCard stages={fiche.stages} />
    </>
  );
}

export default function ManagerOnboardeeDetailPage({ params }: Params) {
  return (
    <Suspense fallback={null}>
      <Fiche params={params} />
    </Suspense>
  );
}

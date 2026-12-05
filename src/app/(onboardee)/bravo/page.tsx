import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SectionCard } from "@/components/vb/section-card";
import { BravoHero } from "@/features/fin-de-parcours/BravoHero";
import { completeJourney, ensureFinalTips, journeyRecap, type TipsContext } from "@/features/fin-de-parcours/completion";
import { Confetti } from "@/features/fin-de-parcours/Confetti";
import { FinalTipsList } from "@/features/fin-de-parcours/FinalTipsList";
import { completionDeps, loadBravo, markCelebrated } from "@/features/fin-de-parcours/store";
import { requireRole } from "@/lib/auth/session";
import type { FinalTips } from "@/db/schema";

type TipsProps = { id: string; finalTips: FinalTips | null; context: TipsContext };

/** Les conseils peuvent demander quelques secondes à l'IA : ils arrivent après le reste de la page. */
async function Tips(props: TipsProps) {
  const tips = await ensureFinalTips(props, completionDeps);
  return <FinalTipsList tips={tips} />;
}

async function Bravo() {
  const user = await requireRole("onboardee");
  const data = await loadBravo(user.id);
  if (!data) redirect("/profil");
  if (data.missions.length === 0 || data.missions.some((m) => m.status !== "done")) redirect("/accueil");

  // Arrivée directe sur /bravo : la porte de l'accueil n'a pas encore terminé le parcours.
  await completeJourney(
    { id: data.id, onboardeeName: data.onboardee.name, managerUserId: data.managerUserId },
    completionDeps,
  );
  if (!data.celebratedAt) await markCelebrated(data.id, new Date());

  const recap = journeyRecap({
    missions: data.missions,
    arrivalDate: data.arrivalDate,
    completedAt: data.completedAt ?? new Date(),
    feedbackCount: data.feedbacks.length,
  });

  return (
    <>
      <Confetti />
      <BravoHero firstName={data.firstName} recap={recap} />
      <SectionCard title="Trois conseils pour la suite" eyebrow="De la part de Bado">
        <Suspense fallback={<p className="text-sm text-muted-foreground">Bado prépare tes conseils…</p>}>
          <Tips id={data.id} finalTips={data.finalTips} context={data.context} />
        </Suspense>
      </SectionCard>
    </>
  );
}

export default function BravoPage() {
  return (
    <Suspense fallback={null}>
      <Bravo />
    </Suspense>
  );
}

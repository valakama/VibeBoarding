import { AccueilHeader } from "@/features/accueil/AccueilHeader";
import { MissionsCard } from "@/features/accueil/MissionsCard";
import { ParcoursCard } from "@/features/accueil/ParcoursCard";
import { VisiteGuidee } from "@/features/accueil/VisiteGuidee";
import { AgendaCard } from "@/features/agenda/AgendaCard";
import { CompletionGate } from "@/features/fin-de-parcours/CompletionGate";
import { BuddyCard } from "@/features/qui-fait-quoi/BuddyCard";
import { QuiFaitQuoiCard } from "@/features/qui-fait-quoi/QuiFaitQuoiCard";
import { WikiTutorielCard } from "@/features/wiki/WikiTutorielCard";
import { requireRole } from "@/lib/auth/session";

export default async function AccueilPage() {
  await requireRole("onboardee");

  return (
    <>
      <AccueilHeader />
      <div className="relative">
        <ParcoursCard />
        <VisiteGuidee />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MissionsCard />
        </div>
        <div className="flex flex-col gap-6">
          <AgendaCard />
          <QuiFaitQuoiCard />
          <BuddyCard />
          <WikiTutorielCard />
        </div>
      </div>
      <CompletionGate />
    </>
  );
}

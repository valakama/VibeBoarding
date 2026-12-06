import { redirect } from "next/navigation";

import { AccueilHeader } from "@/features/accueil/AccueilHeader";
import { MissionsCard } from "@/features/accueil/MissionsCard";
import { ParcoursCard } from "@/features/accueil/ParcoursCard";
import { TourProvider } from "@/features/accueil/TourContext";
import { TourTarget } from "@/features/accueil/VisiteGuidee";
import { getAccueilData } from "@/features/accueil/queries";
import { AgendaCard } from "@/features/agenda/AgendaCard";
import { CompletionGate } from "@/features/fin-de-parcours/CompletionGate";
import { BuddyCard } from "@/features/qui-fait-quoi/BuddyCard";
import { QuiFaitQuoiCard } from "@/features/qui-fait-quoi/QuiFaitQuoiCard";
import { WikiTutorielCard } from "@/features/wiki/WikiTutorielCard";
import { homePathFor } from "@/lib/auth/routing";
import { requireRole } from "@/lib/auth/session";

export default async function AccueilPage() {
  const user = await requireRole("onboardee");
  const data = await getAccueilData(user);

  if (data.kind === "redirect") {
    redirect(homePathFor({ role: user.role, onboardingStatus: data.status }));
  }

  return (
    <TourProvider initialTourCompletedAt={data.tourCompletedAt}>
      <AccueilHeader header={data.header} />
      <TourTarget id="parcours">
        <ParcoursCard parcours={data.parcours} />
      </TourTarget>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <TourTarget id="missions" className="lg:col-span-2">
          <MissionsCard initialMissions={data.missions} />
        </TourTarget>
        <div className="flex flex-col gap-6">
          <TourTarget id="agenda">
            <AgendaCard />
          </TourTarget>
          <TourTarget id="qui-fait-quoi">
            <QuiFaitQuoiCard />
          </TourTarget>
          <BuddyCard />
          <WikiTutorielCard />
        </div>
      </div>
      <CompletionGate />
    </TourProvider>
  );
}

import { redirect } from "next/navigation";

import { ArrivalHeader } from "@/components/shell/ArrivalHeader";
import { WaitingScreen } from "@/features/generation/WaitingScreen";
import { loadWaitingInfo } from "@/features/generation/store";
import { homePathFor } from "@/lib/auth/routing";
import { requireRole } from "@/lib/auth/session";

export default async function EnAttentePage() {
  const user = await requireRole("onboardee");
  const info = await loadWaitingInfo(user.id);

  // Seuls `profile_validated`, `generating` et `draft_ready` restent ici ; les autres statuts ont leur page.
  const home = homePathFor({ role: "onboardee", onboardingStatus: info?.status ?? null });
  if (!info || home !== "/en-attente") redirect(home);

  return (
    <>
      <ArrivalHeader currentStep="parcours" user={user} />
      <main className="mx-auto flex max-w-[720px] flex-col px-6 py-16 md:px-10">
        <WaitingScreen
          mode={info.status === "draft_ready" ? "review" : "generating"}
          companyName={info.companyName}
          managerName={info.managerName}
          arrivalDate={info.arrivalDate}
        />
      </main>
    </>
  );
}

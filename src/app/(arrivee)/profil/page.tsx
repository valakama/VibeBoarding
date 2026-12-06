import { redirect } from "next/navigation";

import { ArrivalHeader } from "@/components/shell/ArrivalHeader";
import { ProfileScreen } from "@/features/profil/ProfileScreen";
import { loadProfilePage } from "@/features/profil/store";
import { homePathFor } from "@/lib/auth/routing";
import { requireRole } from "@/lib/auth/session";

export default async function ProfilPage() {
  const user = await requireRole("onboardee");
  const data = await loadProfilePage(user.id);

  // Le profil ne se modifie que tant qu'il n'est pas validé ; ensuite, chaque statut a sa page.
  const home = homePathFor({ role: "onboardee", onboardingStatus: data?.status ?? null });
  if (data && home !== "/profil") redirect(home);

  return (
    <>
      <ArrivalHeader currentStep="profil" user={user} />
      <main className="mx-auto max-w-[1180px] px-6 pt-10 pb-16 md:px-10">
        {data ? (
          <ProfileScreen data={data} email={user.email} />
        ) : (
          <p className="text-muted-foreground">Aucun parcours n&apos;est encore ouvert pour toi : contacte ton manager.</p>
        )}
      </main>
    </>
  );
}

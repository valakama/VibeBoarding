import { ArrivalHeader } from "@/components/shell/ArrivalHeader";
import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ProfilPage() {
  await requireRole("onboardee");

  return (
    <>
      <ArrivalHeader currentStep="profil" />
      <main className="mx-auto max-w-[1180px] px-6 py-10 md:px-10">
        <ComingSoon title="Ton profil" />
      </main>
    </>
  );
}

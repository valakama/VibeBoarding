import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerOnboardeeDetailPage() {
  await requireRole("manager");

  return <ComingSoon title="Fiche onboardé" />;
}

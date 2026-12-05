import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function MissionDetailPage() {
  await requireRole("onboardee");

  return <ComingSoon title="Détail de la mission" />;
}

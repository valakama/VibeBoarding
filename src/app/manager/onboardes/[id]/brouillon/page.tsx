import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerOnboardeeDraftPage() {
  await requireRole("manager");

  return <ComingSoon title="Brouillon du parcours" />;
}

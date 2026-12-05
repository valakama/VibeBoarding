import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerTeamPage() {
  await requireRole("manager");

  return <ComingSoon title="Mon équipe" />;
}

import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerSourcesPage() {
  await requireRole("manager");

  return <ComingSoon title="Sources de l'équipe" />;
}

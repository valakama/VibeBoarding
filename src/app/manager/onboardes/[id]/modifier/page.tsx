import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ManagerOnboardeeEditPage() {
  await requireRole("manager");

  return <ComingSoon title="Modifier le parcours" />;
}

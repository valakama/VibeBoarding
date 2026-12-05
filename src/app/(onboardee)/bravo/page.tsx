import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function BravoPage() {
  await requireRole("onboardee");

  return <ComingSoon title="Bravo !" />;
}

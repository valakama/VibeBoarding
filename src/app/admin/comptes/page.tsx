import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function AdminAccountsPage() {
  await requireRole("admin");

  return <ComingSoon title="Comptes" />;
}

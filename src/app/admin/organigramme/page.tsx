import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function AdminOrgChartPage() {
  await requireRole("admin");

  return <ComingSoon title="Organigramme" />;
}

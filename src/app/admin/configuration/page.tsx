import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function AdminConfigPage() {
  await requireRole("admin");

  return (
    <>
      <ComingSoon title="Configuration du parcours" />
      <div id="sources" />
    </>
  );
}

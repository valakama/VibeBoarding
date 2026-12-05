import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireUser } from "@/lib/auth/session";

export default async function WikiPage() {
  await requireUser();

  return <ComingSoon title="Wiki interne" />;
}

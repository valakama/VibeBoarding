import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireUser } from "@/lib/auth/session";

export default async function OrganigrammePage() {
  await requireUser();

  return <ComingSoon title="Organigramme" />;
}

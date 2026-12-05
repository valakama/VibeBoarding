import { ComingSoon } from "@/components/shell/ComingSoon";
import { requireRole } from "@/lib/auth/session";

export default async function ParcoursPage() {
  await requireRole("onboardee");

  return (
    <>
      <ComingSoon title="Mon parcours" />
      <div id="missions" />
    </>
  );
}

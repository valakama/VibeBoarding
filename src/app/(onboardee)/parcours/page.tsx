import { redirect } from "next/navigation";

import { ParcoursView } from "@/features/missions/ParcoursView";
import { getParcoursData } from "@/features/missions/queries";
import { homePathFor } from "@/lib/auth/routing";
import { requireRole } from "@/lib/auth/session";

export default async function ParcoursPage() {
  const user = await requireRole("onboardee");
  const data = await getParcoursData(user.id);

  if (data.kind === "redirect") {
    redirect(homePathFor({ role: user.role, onboardingStatus: data.status }));
  }

  return <ParcoursView vm={data.vm} />;
}

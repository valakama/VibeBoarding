import { SectionCard } from "@/components/vb/section-card";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

import { LateMissionsList } from "./LateMissionsList";
import { loadManagerSuivi } from "./load-suivi";

export async function LateMissionsCard() {
  const user = await requireRole("manager");
  const { late } = await loadManagerSuivi(user.id, toIsoDate(new Date()));
  return (
    <SectionCard id="retards" title="Missions en retard" className="gap-3.5">
      <LateMissionsList rows={late} />
    </SectionCard>
  );
}

import { SectionCard } from "@/components/vb/section-card";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

import { loadManagerSuivi } from "./load-suivi";
import { PendingValidationsList } from "./PendingValidationsList";

export async function PendingValidationsCard() {
  const user = await requireRole("manager");
  const { pending } = await loadManagerSuivi(user.id, toIsoDate(new Date()));
  return (
    <SectionCard id="livrables" title="Livrables à valider">
      <PendingValidationsList items={pending} />
    </SectionCard>
  );
}

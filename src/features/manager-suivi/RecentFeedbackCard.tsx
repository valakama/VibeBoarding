import { SectionCard } from "@/components/vb/section-card";
import { requireRole } from "@/lib/auth/session";
import { toIsoDate } from "@/lib/domain";

import { loadManagerSuivi } from "./load-suivi";
import { RecentFeedbackList } from "./RecentFeedbackList";

export async function RecentFeedbackCard() {
  const user = await requireRole("manager");
  const { feedback } = await loadManagerSuivi(user.id, toIsoDate(new Date()));
  return (
    <SectionCard title="Retours récents">
      <RecentFeedbackList items={feedback} />
    </SectionCard>
  );
}

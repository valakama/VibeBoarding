import { Suspense } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { loadAdminQualityData } from "./load-qualite";
import { SatisfactionView } from "./views";

async function SatisfactionLoader() {
  const data = await loadAdminQualityData();
  return <SatisfactionView data={data} />;
}

export function SatisfactionChart() {
  return (
    <Suspense fallback={<SectionCard title="Satisfaction des onboardés"><p className="text-sm text-muted-foreground">Chargement…</p></SectionCard>}>
      <SatisfactionLoader />
    </Suspense>
  );
}

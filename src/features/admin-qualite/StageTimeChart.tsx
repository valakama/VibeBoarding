import { Suspense } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { loadAdminQualityData } from "./load-qualite";
import { StageTimeView } from "./views";

async function StageTimeLoader() {
  const data = await loadAdminQualityData();
  return <StageTimeView data={data} />;
}

export function StageTimeChart() {
  return (
    <Suspense fallback={<SectionCard title="Temps moyen par période"><p className="text-sm text-muted-foreground">Chargement…</p></SectionCard>}>
      <StageTimeLoader />
    </Suspense>
  );
}

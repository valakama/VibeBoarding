import { Suspense } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { loadAdminQualityData } from "./load-qualite";
import { ReferentLoadView } from "./views";

async function ReferentLoadLoader() {
  const data = await loadAdminQualityData();
  return <ReferentLoadView data={data} />;
}

export function ReferentLoadChart() {
  return (
    <Suspense fallback={<SectionCard title="Charge des référents"><p className="text-sm text-muted-foreground">Chargement…</p></SectionCard>}>
      <ReferentLoadLoader />
    </Suspense>
  );
}

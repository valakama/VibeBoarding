import { Suspense } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { loadAdminQualityData } from "./load-qualite";
import { ProblemMissionsView } from "./views";

async function ProblemMissionsLoader() {
  const data = await loadAdminQualityData();
  return <ProblemMissionsView data={data} />;
}

export function ProblemMissionsList() {
  return (
    <Suspense fallback={<SectionCard title="Missions problématiques"><p className="text-sm text-muted-foreground">Chargement…</p></SectionCard>}>
      <ProblemMissionsLoader />
    </Suspense>
  );
}

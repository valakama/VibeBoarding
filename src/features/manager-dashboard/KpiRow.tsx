import { KpiTile } from "@/components/vb/kpi-tile";

import type { DashboardKpis } from "./dashboard";

export function KpiRow({ kpis }: { kpis: DashboardKpis }) {
  return (
    <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile label="Onboardés actifs" value={kpis.active} />
      <KpiTile label="Missions terminées" value={kpis.missionsDone} suffix={` / ${kpis.missionsTotal}`} tone="done" />
      <KpiTile label="En cours" value={kpis.inProgress} tone="progress" />
      <KpiTile label="En retard" value={kpis.late} tone="late" />
    </section>
  );
}

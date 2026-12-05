import { KpiTile } from "@/components/vb/kpi-tile";

export function KpiRow() {
  return (
    <section aria-label="Indicateurs clés" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile label="Emplacement KpiRow (#20)" value="—" />
    </section>
  );
}

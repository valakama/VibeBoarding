import { KpiTile } from "@/components/vb/kpi-tile";

export function AdminKpis() {
  return (
    <section aria-label="Indicateurs globaux" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiTile label="Emplacement AdminKpis (#22)" value="—" />
    </section>
  );
}

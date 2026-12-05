import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { OrgChartExplorer } from "@/features/organigramme/OrgChartExplorer";
import { loadOrgChart } from "@/features/organigramme/queries";
import { requireUser } from "@/lib/auth/session";

async function OrganigrammeContent() {
  await requireUser();
  const { people } = await loadOrgChart();
  return <OrgChartExplorer people={people} />;
}

export default function OrganigrammePage() {
  return (
    <>
      <PageHeader
        title="Organigramme"
        subtitle="Découvre les équipes de Nébula et à qui t'adresser selon tes besoins"
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
        <OrganigrammeContent />
      </Suspense>
    </>
  );
}

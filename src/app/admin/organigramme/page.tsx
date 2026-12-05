import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { AdminOrgManager } from "@/features/organigramme/AdminOrgManager";
import { loadOrgChart } from "@/features/organigramme/queries";
import { requireRole } from "@/lib/auth/session";

async function AdminOrgContent() {
  await requireRole("admin");
  const { people, teams } = await loadOrgChart();
  return <AdminOrgManager people={people} teams={teams} />;
}

export default function AdminOrgChartPage() {
  return (
    <>
      <PageHeader
        title="Organigramme"
        subtitle="Importe le CSV de l'entreprise ou ajuste les rôles et sujets de contact"
      />
      <Suspense fallback={<p className="text-sm text-muted-foreground">Chargement…</p>}>
        <AdminOrgContent />
      </Suspense>
    </>
  );
}

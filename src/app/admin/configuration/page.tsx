import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { ContextBlocks } from "@/features/admin-config/ContextBlocks";
import { loadCompanyConnections, loadContextBlocks } from "@/features/admin-config/queries";
import { SourcesSection } from "@/features/admin-config/SourcesSection";
import { requireRole } from "@/lib/auth/session";

/** Lit la session et la base : rendu à la requête, derrière le `<Suspense>` de la page. */
async function AdminConfiguration() {
  await requireRole("admin");
  const [blocks, connections] = await Promise.all([loadContextBlocks(), loadCompanyConnections()]);

  return (
    <div className="flex flex-wrap items-start gap-6">
      <ContextBlocks blocks={blocks} />
      <SourcesSection connections={connections} now={new Date()} />
    </div>
  );
}

export default function AdminConfigPage() {
  return (
    <>
      <PageHeader
        title="Configuration du parcours"
        subtitle="Ce que tu renseignes ici nourrit l'IA qui génère le parcours de chaque onboardé."
      />
      <Suspense fallback={<p className="text-muted-foreground">Chargement de la configuration…</p>}>
        <AdminConfiguration />
      </Suspense>
    </>
  );
}

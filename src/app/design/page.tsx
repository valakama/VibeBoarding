import { Suspense } from "react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";
import { requireRole } from "@/lib/auth/session";

import { FoundationSections, PeopleSections, StatusSections } from "./sections";

export const metadata = { title: "Design system · VibeBoarding" };

// Page de référence pour toute l'équipe. La session se lit derrière <Suspense> (cacheComponents).
export default function DesignPage() {
  return (
    <Suspense fallback={null}>
      <Catalogue />
    </Suspense>
  );
}

async function Catalogue() {
  await requireRole("onboardee", "manager", "admin");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-7 px-6 py-10 sm:px-12">
      <PageHeader
        eyebrow="Référence pour toutes les équipes"
        title="Design system"
        subtitle="Palette, polices et composants de base. Tout passe par des variables : change de palette ci-dessous."
        actions={<Button>Action principale</Button>}
      />
      <FoundationSections />
      <StatusSections />
      <PeopleSections />
    </main>
  );
}

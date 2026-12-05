import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { getWikiPages } from "@/features/wiki/queries";
import { WikiReader } from "@/features/wiki/WikiReader";
import { WikiTutorial } from "@/features/wiki/WikiTutorial";
import { requireUser } from "@/lib/auth/session";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

async function Wiki({ searchParams }: { searchParams: SearchParams }) {
  await requireUser();
  const { page } = await searchParams;
  const pages = await getWikiPages();

  return (
    <>
      <PageHeader title="Wiki interne" subtitle="Les pages de référence de Nébula, relues et tenues à jour par les équipes." />
      <section aria-labelledby="wiki-reference" className="flex flex-col gap-4">
        <h2 id="wiki-reference" className="font-heading text-xl font-bold">
          Pages « Référence »
        </h2>
        <WikiReader pages={pages} initialPageId={typeof page === "string" ? page : undefined} />
      </section>
      <WikiTutorial />
    </>
  );
}

export default function WikiPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <Wiki searchParams={searchParams} />
    </Suspense>
  );
}

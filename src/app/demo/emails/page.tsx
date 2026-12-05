import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageHeader } from "@/components/vb/page-header";
import { SectionCard } from "@/components/vb/section-card";
import { getOutboxEmail, listOutboxEmails } from "@/lib/email";

import { EmailList } from "./email-list";
import { EmailPreview } from "./email-preview";
import { TestEmailForm } from "./test-email-form";

export const metadata = { title: "Boîte de réception de démo · VibeBoarding" };

// Pas de requireRole : page de démo ouverte sans compte (invitation montrée à l'écran, tests e2e).
// Elle n'existe qu'avec DEMO_MODE=true, lu à la requête derrière <Suspense> (cacheComponents).
export default function DemoEmailsPage({ searchParams }: PageProps<"/demo/emails">) {
  return (
    <Suspense fallback={null}>
      <Inbox searchParams={searchParams} />
    </Suspense>
  );
}

async function Inbox({ searchParams }: Pick<PageProps<"/demo/emails">, "searchParams">) {
  await connection();
  if (process.env.DEMO_MODE !== "true") notFound();

  const { id } = await searchParams;
  const emails = await listOutboxEmails();
  const selectedId = typeof id === "string" ? id : emails[0]?.id;
  const selected = selectedId ? await getOutboxEmail(selectedId) : undefined;

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-7 px-6 py-10 sm:px-12">
      <PageHeader
        eyebrow="Mode démo"
        title="Boîte de réception de démo"
        subtitle="Tous les e-mails de l'application, envoyés ou non. Les adresses @nebula.example ne partent jamais."
        actions={<TestEmailForm />}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <SectionCard title={`E-mails (${emails.length})`}>
          <EmailList emails={emails} selectedId={selected?.id} />
        </SectionCard>
        <SectionCard title="Aperçu">
          <EmailPreview email={selected} />
        </SectionCard>
      </div>
    </main>
  );
}

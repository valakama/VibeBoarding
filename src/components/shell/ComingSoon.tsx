import { EmptyState } from "@/components/vb/empty-state";
import { PageHeader } from "@/components/vb/page-header";

type ComingSoonProps = {
  title: string;
  description?: string;
};

/** Page d'attente d'un écran pas encore construit : titre de la page, puis Bado au repos. */
export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <>
      <PageHeader title={title} subtitle={description} />
      <EmptyState title="Bientôt ici" className="rounded-2xl border bg-card py-16">
        Cet écran est prêt pour la suite du parcours VibeBoarding.
      </EmptyState>
    </>
  );
}

import { Bado } from "@/components/bado/bado";

type ComingSoonProps = {
  title: string;
  description?: string;
};

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <section className="flex flex-col items-start gap-6">
      <div className="flex flex-col gap-1.5">
        <h1 className="m-0 font-heading text-3xl font-bold tracking-[-0.02em] md:text-4xl">
          {title}
        </h1>
        {description ? <p className="m-0 text-muted-foreground">{description}</p> : null}
      </div>
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-3xl border border-border bg-card px-6 py-16 text-center">
        <Bado state="repos" size={120} />
        <p className="m-0 text-lg font-semibold text-card-foreground">Bientôt ici</p>
        <p className="m-0 max-w-md text-sm text-muted-foreground">
          Cet écran est prêt pour la suite du parcours VibeBoarding.
        </p>
      </div>
    </section>
  );
}

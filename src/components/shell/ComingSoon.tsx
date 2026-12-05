type ComingSoonProps = {
  title: string;
  description?: string;
};

export function ComingSoon({ title, description }: ComingSoonProps) {
  return (
    <section className="flex flex-col items-start gap-6">
      <div className="flex flex-col gap-1.5">
        <h1
          className="m-0 text-3xl font-bold tracking-[-0.02em] md:text-4xl"
          style={{ fontFamily: "var(--font-heading, Unbounded, sans-serif)" }}
        >
          {title}
        </h1>
        {description ? <p className="m-0 text-[#5E5E6B]">{description}</p> : null}
      </div>
      <div className="flex w-full flex-col items-center justify-center gap-4 rounded-3xl border border-[#E4E3DC] bg-white px-6 py-16 text-center">
        <div
          aria-hidden="true"
          className="grid h-16 w-16 place-items-center rounded-2xl bg-[#FBDDD4] text-2xl font-bold text-[#7A2E5A]"
        >
          :)
        </div>
        <p className="m-0 text-lg font-semibold text-[#16161D]">Bientôt ici</p>
        <p className="m-0 max-w-md text-sm text-[#5E5E6B]">
          Cet écran est prêt pour la suite du parcours VibeBoarding.
        </p>
      </div>
    </section>
  );
}

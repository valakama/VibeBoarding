export function AccueilHeader() {
  return (
    <header className="flex flex-col gap-1.5">
      <h1
        className="m-0 text-3xl font-bold tracking-[-0.02em] md:text-4xl"
        style={{ fontFamily: "var(--font-heading, Unbounded, sans-serif)" }}
      >
        Bonjour
      </h1>
      <p className="m-0 text-[#5E5E6B]">Ton espace d&apos;accueil VibeBoarding</p>
    </header>
  );
}

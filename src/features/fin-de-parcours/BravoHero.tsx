import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Bado } from "@/components/bado/bado";

import type { RecapItem } from "./completion";

/** Haut de la page `/bravo` : Bado qui fête, « Tu es prêt ! », récap du parcours. */
export function BravoHero({ firstName, recap }: { firstName: string; recap: readonly RecapItem[] }) {
  return (
    <section className="flex flex-col items-center gap-6 rounded-3xl bg-tint px-6 py-10 text-center text-tint-foreground sm:px-10 sm:py-12">
      <Bado state="bravo" size={168} animated loading="eager" />
      <div className="flex flex-col gap-3">
        <h1 className="text-4xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-5xl">Tu es prêt !</h1>
        <p className="mx-auto max-w-xl text-lg">
          Bravo {firstName}, tu as terminé ton parcours d&apos;intégration chez Nébula. Ton manager est prévenu.
        </p>
      </div>
      <ul aria-label="Ton parcours en chiffres" className="flex flex-wrap justify-center gap-3">
        {recap.map((item) => (
          <li key={item.label} className="flex min-w-36 flex-col rounded-2xl bg-card px-5 py-4 text-foreground">
            <strong className="font-heading text-3xl font-bold tracking-[-0.02em] text-primary">{item.value}</strong>
            <span className="text-sm text-muted-foreground">{item.label}</span>
          </li>
        ))}
      </ul>
      <Link
        href="/parcours"
        className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 font-semibold text-primary-foreground hover:bg-primary/85"
      >
        Revoir mon parcours
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

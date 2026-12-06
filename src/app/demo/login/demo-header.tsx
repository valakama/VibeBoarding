import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Bado } from "@/components/bado/bado";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { PalettePicker } from "@/components/vb/palette-picker";

/** Barre du haut et bannière d'accueil de la page /demo/login. */
export function DemoLoginHeader() {
  return (
    <>
      <nav aria-label="Navigation démo" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="w-fit rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <BrandLogo size="lg" className="px-0" />
          </Link>
          <Link
            href="/connexion"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:border-primary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            Connexion SSO
          </Link>
        </div>
        <PalettePicker />
      </nav>
      <header className="flex items-center justify-between gap-6 rounded-3xl border border-tint-line/40 bg-tint p-6 text-tint-foreground sm:p-8">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-[0.06em] text-tint-accent uppercase">
            Mode démo · Nébula
          </p>
          <h1 className="font-heading text-3xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-4xl">
            Choisis un personnage
          </h1>
          <p className="max-w-xl text-tint-muted-foreground">
            Un clic suffit pour te connecter, sans mot de passe. Tu arrives directement sur la page de son rôle.
          </p>
        </div>
        <Bado state="pointe" animated size={120} className="hidden sm:block" />
      </header>
    </>
  );
}

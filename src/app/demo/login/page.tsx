import { Suspense } from "react";

import { Bado } from "@/components/bado/bado";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

import { AccountSections } from "./account-sections";
import { ResetButton } from "./reset-button";

export const metadata = { title: "Connexion de démo · Viboarding" };

/** Bandeau affiché au retour de POST /demo/reset (`?reinitialise=1` ou `?reinitialise=echec`). */
async function ResetNotice({ searchParams }: Pick<PageProps<"/demo/login">, "searchParams">) {
  const { reinitialise } = await searchParams;
  if (reinitialise === "1") {
    return (
      <Alert>
        <AlertDescription>Démo réinitialisée : toutes les données sont revenues à leur état de départ.</AlertDescription>
      </Alert>
    );
  }
  if (reinitialise === "echec") {
    return (
      <Alert variant="destructive">
        <AlertDescription>La réinitialisation a échoué, réessaie ou préviens l’équipe.</AlertDescription>
      </Alert>
    );
  }
  return null;
}

/** Sélecteur de personnages (DEMO_MODE=true) : un clic ouvre une vraie session. */
export default function DemoLoginPage({ searchParams }: PageProps<"/demo/login">) {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 sm:py-14">
        <a href="/connexion" className="flex w-fit items-center gap-2.5">
          <span className="grid size-[34px] place-items-center rounded-[10px] bg-primary">
            <span className="size-3.5 rounded-full bg-primary-foreground" />
          </span>
          <span className="font-heading text-[19px] font-bold tracking-[-0.01em]">viboarding</span>
        </a>
        <header className="flex items-center justify-between gap-6 rounded-2xl bg-tint p-6 text-tint-foreground sm:p-8">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-tint-accent">Mode démo · Nébula</p>
            <h1 className="font-heading text-3xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-4xl">
              Choisis un personnage
            </h1>
            <p className="max-w-xl text-tint-muted-foreground">
              Un clic suffit pour te connecter, sans mot de passe. Tu arrives directement sur la page de son rôle.
            </p>
          </div>
          <Bado state="pointe" animated size={120} className="hidden sm:block" />
        </header>
        <Suspense fallback={null}>
          <ResetNotice searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-96 rounded-2xl" />}>
          <AccountSections />
        </Suspense>
        <ResetButton />
      </div>
    </div>
  );
}

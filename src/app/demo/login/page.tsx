import { Suspense } from "react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";

import { AccountSections } from "./account-sections";
import { DemoLoginHeader } from "./demo-header";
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
        <DemoLoginHeader />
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

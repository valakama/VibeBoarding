import Link from "next/link";

import { Bado } from "@/components/bado/bado";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <Bado state="lost" size={200} animated loading="eager" alt="Bado, perdu" />
      <h1 className="text-3xl font-bold">Cette page s&apos;est perdue en route</h1>
      <p className="max-w-md text-muted-foreground">
        Le lien est peut-être périmé, ou la page n&apos;existe pas. On te ramène au bon endroit.
      </p>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-6")}>
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}

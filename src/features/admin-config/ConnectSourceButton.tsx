"use client";

import { useTransition } from "react";

import { connectSource } from "./actions";

/** Connexion simulée d'une source (Confluence) : elle passe à « Connecté » avec un contenu factice. */
export function ConnectSourceButton({ connectionId, sourceName }: { connectionId: string; sourceName: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={`Connecter ${sourceName}`}
      onClick={() => startTransition(async () => void (await connectSource(connectionId)))}
      className="h-10 flex-none rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/85 disabled:opacity-60"
    >
      {pending ? "Connexion…" : "Connecter"}
    </button>
  );
}

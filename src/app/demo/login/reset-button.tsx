"use client";

// Bouton discret de remise à zéro de la démo (entre deux battles), en bas de /demo/login.
// Envoi natif du formulaire (POST /demo/reset) : useFormStatus ne suit que les actions React,
// d'où l'état local posé à l'envoi.
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";

const CONFIRMATION = "Remettre toutes les données de démo à zéro ? Tout le monde sera déconnecté.";

export function ResetButton() {
  const [pending, setPending] = useState(false);

  const confirmReset = (event: FormEvent<HTMLFormElement>) => {
    if (pending || !window.confirm(CONFIRMATION)) {
      event.preventDefault();
      return;
    }
    setPending(true);
  };

  return (
    <form method="post" action="/demo/reset" onSubmit={confirmReset} className="flex justify-end">
      <Button type="submit" variant="ghost" size="sm" disabled={pending} className="text-muted-foreground">
        {pending ? "Réinitialisation…" : "Réinitialiser la démo"}
      </Button>
    </form>
  );
}

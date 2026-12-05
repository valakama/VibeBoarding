"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { CreateManagerForm } from "./CreateManagerForm";
import { CreateOnboardeeForm } from "./CreateOnboardeeForm";
import type { ManagerOption, TeamOption } from "./queries";

type Kind = "onboardee" | "manager";

const KINDS: { value: Kind; label: string }[] = [
  { value: "onboardee", label: "Onboardé" },
  { value: "manager", label: "Manager" },
];

/** Bouton « Créer un compte » et sa modale : manager ou onboardé. */
export function CreateAccountDialog({ teams, managers }: { teams: TeamOption[]; managers: ManagerOption[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<Kind>("onboardee");
  const managerNames = new Map(managers.map((m) => [m.id, m.name]));

  const done = () => {
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)} className="h-11 rounded-full px-5 font-semibold">
        <Plus className="size-4" aria-hidden="true" />
        Créer un compte
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-7 sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">Créer un compte</DialogTitle>
            <DialogDescription>
              {kind === "manager"
                ? "Le manager pilote les parcours de son équipe."
                : "La personne recevra un e-mail d'invitation pour se connecter en SSO."}
            </DialogDescription>
          </DialogHeader>
          <div role="radiogroup" aria-label="Type de compte" className="flex w-fit gap-1 rounded-full bg-muted p-1">
            {KINDS.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={kind === option.value}
                onClick={() => setKind(option.value)}
                className={cn(
                  "h-9 rounded-full px-4 text-sm font-semibold",
                  kind === option.value ? "bg-card shadow-sm" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
          {kind === "manager" ? (
            <CreateManagerForm teams={teams} managerNames={managerNames} onDone={done} />
          ) : (
            <CreateOnboardeeForm teams={teams} managers={managers} onDone={done} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

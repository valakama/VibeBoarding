"use client";

import type { ReactNode } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export const SELECT_CLASS =
  "h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function Field({ id, label, children, wide }: { id: string; label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1.5", wide && "sm:col-span-2")}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}

/** Prénom, nom et e-mail : communs aux deux formulaires. */
export function IdentityFields({ prefix }: { prefix: string }) {
  return (
    <>
      <Field id={`${prefix}-prenom`} label="Prénom">
        <Input id={`${prefix}-prenom`} name="firstName" placeholder="Prénom" required />
      </Field>
      <Field id={`${prefix}-nom`} label="Nom">
        <Input id={`${prefix}-nom`} name="lastName" placeholder="Nom" required />
      </Field>
      <Field id={`${prefix}-mail`} label="E-mail professionnel" wide>
        <Input id={`${prefix}-mail`} name="email" type="email" placeholder="prenom.nom@nebula.example" required />
      </Field>
    </>
  );
}

export function FormError({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
      {error}
    </p>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { FileText, Play } from "lucide-react";

import { Bado } from "@/components/bado/bado";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SectionCard } from "@/components/vb/section-card";

import { WIKI_CARD_STEPS, WIKI_TUTORIAL_SCREENS } from "./content";
import type { WikiReferencePage } from "./queries";

function ReferenceLinks({ pages }: { pages: readonly WikiReferencePage[] }) {
  if (pages.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold text-muted-foreground">Pages « Référence » disponibles :</p>
      <div className="flex flex-wrap gap-1.5">
        {pages.map((page) => (
          <Link
            key={page.id}
            href={page.href}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-link hover:border-primary hover:text-link-hover"
          >
            <FileText className="size-3" aria-hidden="true" />
            {page.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

export function WikiTutorielCardView({
  referencePages,
}: {
  referencePages: readonly WikiReferencePage[];
}) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

  const total = WIKI_TUTORIAL_SCREENS.length;
  const current = WIKI_TUTORIAL_SCREENS[step - 1];
  const isLast = step >= total;

  const handleOpen = () => {
    setStep(1);
    setOpen(true);
  };

  return (
    <SectionCard
      id="wiki"
      eyebrow="Tutoriel du wiki interne"
      title="Trouve l'info sans faire le tour des bureaux"
    >
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {WIKI_CARD_STEPS.map((label, index) => (
          <li key={label} className="flex items-start gap-3">
            <span className="grid size-[26px] shrink-0 place-items-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground">
              {index + 1}
            </span>
            <span className="text-sm leading-snug">{label}</span>
          </li>
        ))}
      </ol>

      <Button
        type="button"
        onClick={handleOpen}
        className="mt-auto h-12 w-full rounded-full font-semibold"
      >
        <Play className="size-4" aria-hidden="true" />
        Lancer le tutoriel · 3 min
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <div className="flex items-center gap-3">
              <Bado state="pointe" size={48} />
              <div>
                <p className="text-xs font-bold tracking-wide text-primary uppercase">
                  Étape {step}/{total}
                </p>
                <DialogTitle className="font-heading text-lg">{current.title}</DialogTitle>
              </div>
            </div>
            <DialogDescription className="pt-2 text-sm leading-relaxed text-foreground">
              {current.body}
            </DialogDescription>
          </DialogHeader>

          <p className="rounded-xl bg-muted px-3.5 py-2.5 text-xs text-muted-foreground">
            {current.tip}
          </p>

          <ReferenceLinks pages={referencePages} />

          <DialogFooter className="sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              disabled={step <= 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              Précédent
            </Button>
            <Button
              type="button"
              onClick={() => (isLast ? setOpen(false) : setStep((s) => s + 1))}
              className="rounded-full px-5 font-semibold"
            >
              {isLast ? "Terminer" : "Suivant"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SectionCard>
  );
}

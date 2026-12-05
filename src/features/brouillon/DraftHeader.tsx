import { CheckCircle2, Save, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";

import { formatIsoDate } from "./draft";
import type { DraftOnboardee } from "./types";

type DraftHeaderProps = {
  onboardee: DraftOnboardee;
  pending: boolean;
  onSave: () => void;
  onValidate: () => void;
};

/** En-tête : qui arrive, quand, et les actions « Enregistrer » / « Valider le parcours ». */
export function DraftHeader({ onboardee, pending, onSave, onValidate }: DraftHeaderProps) {
  const details = [
    onboardee.jobTitle,
    onboardee.arrivalDate ? `arrivée le ${formatIsoDate(onboardee.arrivalDate)}` : null,
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        eyebrow="Brouillon du parcours"
        title={onboardee.name}
        subtitle={details.join(" · ")}
        actions={
          <>
            <Button variant="outline" size="lg" className="h-10 rounded-full px-5" disabled={pending} onClick={onSave}>
              <Save /> Enregistrer
            </Button>
            <Button size="lg" className="h-10 rounded-full px-5" disabled={pending} onClick={onValidate}>
              <CheckCircle2 /> Valider le parcours
            </Button>
          </>
        }
      />
      <p className="flex items-center gap-2 self-start rounded-full bg-tint px-4 py-1.5 text-sm font-medium text-tint-foreground">
        <Sparkles className="size-4" /> Brouillon généré par l&apos;IA, à relire
      </p>
    </div>
  );
}

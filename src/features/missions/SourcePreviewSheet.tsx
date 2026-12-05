"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { SectionCard } from "@/components/vb/section-card";
import { TagChip } from "@/components/vb/tag-chip";

import type { MissionDetailViewModel } from "./detail-model";

type SourceItem = MissionDetailViewModel["sources"][number];

export function SourcePreviewSheet({ sources }: { sources: readonly SourceItem[] }) {
  const [selected, setSelected] = useState<SourceItem | null>(null);

  if (sources.length === 0) return null;

  return (
    <SectionCard title="Sources rattachées" eyebrow="Documentation">
      <div className="flex flex-col gap-2">
        {sources.map((src) => (
          <button
            key={src.id}
            type="button"
            onClick={() => setSelected(src)}
            className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted px-3.5 py-2.5 text-left text-sm font-medium text-link transition-colors hover:border-primary hover:text-link-hover"
          >
            <span className="inline-flex items-center gap-2">
              <FileText className="size-4 shrink-0" aria-hidden="true" />
              {src.label}
            </span>
            {src.isReference ? <TagChip tone="brand">Référence</TagChip> : null}
          </button>
        ))}
      </div>

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-lg">
          {selected ? (
            <>
              <SheetHeader>
                <div className="flex items-center gap-2">
                  <TagChip>{selected.providerLabel}</TagChip>
                  {selected.isReference ? <TagChip tone="brand">Référence</TagChip> : null}
                </div>
                <SheetTitle className="font-heading text-xl">{selected.title}</SheetTitle>
                <SheetDescription>Contenu issu des sources connectées de l&apos;entreprise</SheetDescription>
              </SheetHeader>
              <div className="mt-4 whitespace-pre-line rounded-xl bg-muted p-4 text-sm leading-relaxed">
                {selected.content ?? "Aucun aperçu disponible pour cette source."}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </SectionCard>
  );
}

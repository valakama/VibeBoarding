"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { SectionCard } from "@/components/vb/section-card";

import { addContextBlock, deleteContextBlock, updateContextBlock } from "./actions";
import { ContextBlockForm } from "./ContextBlockForm";
import type { ContextBlockView } from "./queries";

const NEW = "new";

/** Section « Contexte de l'entreprise » : blocs titre + texte lus par l'IA. */
export function ContextBlocks({ blocks }: { blocks: ContextBlockView[] }) {
  const [editing, setEditing] = useState<string | null>(null);
  const close = () => setEditing(null);

  return (
    <SectionCard title="Contexte de l'entreprise" className="flex-1 basis-[420px]">
      <p className="-mt-3 text-[13px] text-muted-foreground">Culture, équipes, outils, process</p>
      <ul className="flex flex-col gap-2.5" aria-label="Blocs de contexte">
        {blocks.map((block) =>
          editing === block.id ? (
            <li key={block.id}>
              <ContextBlockForm
                initial={block}
                submitLabel="Enregistrer"
                onSubmit={(input) => updateContextBlock(block.id, input)}
                onDelete={() => deleteContextBlock(block.id)}
                onDone={close}
              />
            </li>
          ) : (
            <li key={block.id} className="flex items-start gap-3.5 rounded-2xl bg-muted p-4">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <strong className="font-semibold">{block.title}</strong>
                <span className="line-clamp-3 text-sm leading-[1.45] whitespace-pre-line text-muted-foreground">{block.content}</span>
              </span>
              <button
                type="button"
                onClick={() => setEditing(block.id)}
                aria-label={`Modifier le bloc ${block.title}`}
                className="h-9 flex-none rounded-full border border-input bg-card px-3 text-[13px] font-semibold hover:bg-background"
              >
                Modifier
              </button>
            </li>
          ),
        )}
      </ul>
      {editing === NEW ? (
        <ContextBlockForm submitLabel="Ajouter le bloc" onSubmit={addContextBlock} onDone={close} />
      ) : (
        <button
          type="button"
          onClick={() => setEditing(NEW)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-dashed border-muted-foreground/50 font-semibold hover:bg-muted"
        >
          <Plus className="size-4" aria-hidden="true" />
          Ajouter un bloc de contexte
        </button>
      )}
    </SectionCard>
  );
}

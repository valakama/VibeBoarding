"use client";

import { FileText, PlayCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { hasVideo } from "./markdown";
import { filterWikiPages, type WikiPage } from "./search";
import { WikiContent } from "./WikiContent";

type PageListProps = {
  pages: readonly WikiPage[];
  withVideo: ReadonlySet<string>;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function PageList({ pages, withVideo, selectedId, onSelect }: PageListProps) {
  return (
    <ul aria-label="Pages « Référence »" className="flex flex-col gap-1">
      {pages.map((page) => (
        <li key={page.id}>
          <button
            type="button"
            aria-pressed={page.id === selectedId}
            onClick={() => onSelect(page.id)}
            className={cn(
              "flex w-full items-start gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              page.id === selectedId
                ? "bg-secondary font-semibold hover:bg-secondary"
                : "hover:bg-muted",
            )}
          >
            <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="flex flex-1 flex-col">
              {page.title}
              <span className="text-xs font-normal text-muted-foreground">{page.source} · Référence</span>
            </span>
            {withVideo.has(page.id) && (
              <>
                <PlayCircle className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="sr-only"> · vidéo</span>
              </>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}

function PageReader({ page }: { page: WikiPage }) {
  const headingId = `wiki-page-${page.id}`;
  return (
    <article aria-labelledby={headingId} className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
      <p className="text-xs font-bold tracking-[0.06em] text-muted-foreground uppercase">{page.source} · Page Référence</p>
      <h2 id={headingId} className="font-heading text-2xl font-bold">
        {page.title}
      </h2>
      <WikiContent content={page.content} />
    </article>
  );
}

/** Pages « Référence » des sources : recherche à gauche, lecture dans le panneau de droite. */
export function WikiReader({ pages, initialPageId }: { pages: readonly WikiPage[]; initialPageId?: string }) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(
    pages.some((p) => p.id === initialPageId) ? initialPageId! : (pages[0]?.id ?? null),
  );
  const withVideo = useMemo(() => new Set(pages.filter((p) => hasVideo(p.content)).map((p) => p.id)), [pages]);
  const visible = filterWikiPages(pages, query);
  const selected = pages.find((p) => p.id === selectedId) ?? null;

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(240px,320px)_1fr]">
      <div className="flex flex-col gap-3">
        <label className="relative">
          <span className="sr-only">Rechercher dans le wiki</span>
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Congés, VPN, release…"
            className="h-11 rounded-full bg-card pl-9"
          />
        </label>
        {visible.length === 0 ? (
          <p className="px-3 text-sm text-muted-foreground">Aucune page ne correspond à « {query.trim()} ».</p>
        ) : (
          <PageList pages={visible} withVideo={withVideo} selectedId={selectedId} onSelect={setSelectedId} />
        )}
      </div>
      {selected ? <PageReader page={selected} /> : <p className="text-sm text-muted-foreground">Aucune page de référence pour l&apos;instant.</p>}
    </div>
  );
}

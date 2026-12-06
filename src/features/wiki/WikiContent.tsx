import { CircleAlert, Info, Square, SquareCheck } from "lucide-react";

import { cn } from "@/lib/utils";

import { parseWikiMarkdown, type WikiBlock, type WikiInline } from "./markdown";

function Inline({ nodes }: { nodes: readonly WikiInline[] }) {
  return nodes.map((node, index) => {
    if (node.type === "strong") return <strong key={index}>{node.text}</strong>;
    if (node.type === "link") {
      const external = node.href.startsWith("http");
      return (
        <a
          key={index}
          href={node.href}
          className="font-medium text-link underline underline-offset-2 hover:text-link-hover"
          {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        >
          {node.text}
        </a>
      );
    }
    return node.text;
  });
}

function Lines({ lines }: { lines: readonly WikiInline[][] }) {
  return lines.map((line, index) => (
    <span key={index} className="block">
      <Inline nodes={line} />
    </span>
  ));
}

function Video({ block }: { block: Extract<WikiBlock, { type: "video" }> }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-xl border bg-black">
      {block.player === "file" ? (
        <video src={block.src} aria-label={block.title} controls preload="metadata" className="size-full" />
      ) : (
        <iframe
          src={block.src}
          title={block.title}
          allow="encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="size-full"
        />
      )}
    </div>
  );
}

const CALLOUTS = {
  note: { label: "À savoir", Icon: Info, className: "border-border bg-muted" },
  warning: { label: "Attention", Icon: CircleAlert, className: "border-destructive/40 bg-destructive/10 [&>svg]:text-destructive" },
} as const;

function Callout({ block }: { block: Extract<WikiBlock, { type: "callout" }> }) {
  const { label, Icon, className } = CALLOUTS[block.variant];
  return (
    <aside aria-label={label} className={cn("flex gap-3 rounded-xl border px-4 py-3", className)}>
      <Icon className="mt-1 size-4 shrink-0" aria-hidden="true" />
      <div className="flex flex-col gap-1">
        <strong className="text-sm">{label}</strong>
        <Lines lines={block.lines} />
      </div>
    </aside>
  );
}

function Checklist({ block }: { block: Extract<WikiBlock, { type: "checklist" }> }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
      {block.items.map((item, index) => {
        const Icon = item.checked ? SquareCheck : Square;
        return (
          <li key={index} className="flex items-start gap-2">
            <Icon className="mt-1 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="sr-only">{item.checked ? "Fait : " : "À faire : "}</span>
            <span>
              <Inline nodes={item.content} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function Block({ block }: { block: WikiBlock }) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h3 className="mt-2 font-heading text-lg font-bold"><Inline nodes={block.content} /></h3>
      ) : (
        <h4 className="mt-1 font-semibold"><Inline nodes={block.content} /></h4>
      );
    case "list": {
      const List = block.ordered ? "ol" : "ul";
      return (
        <List className={cn("flex flex-col gap-1 pl-5", block.ordered ? "list-decimal" : "list-disc")}>
          {block.items.map((item, index) => (
            <li key={index}><Inline nodes={item} /></li>
          ))}
        </List>
      );
    }
    case "checklist":
      return <Checklist block={block} />;
    case "callout":
      return <Callout block={block} />;
    case "image":
      // eslint-disable-next-line @next/next/no-img-element -- adresse libre venue des sources, pas d'optimisation Next possible
      return <img src={block.src} alt={block.alt} loading="lazy" className="max-w-full rounded-xl border" />;
    case "video":
      return <Video block={block} />;
    default:
      return <p><Lines lines={block.lines} /></p>;
  }
}

/** Contenu d'une page du wiki, rendu depuis le Markdown limité (aucun HTML brut interprété). */
export function WikiContent({ content }: { content: string | null }) {
  const blocks = content ? parseWikiMarkdown(content) : [];
  if (blocks.length === 0) return <p className="text-[15px] text-muted-foreground">Cette page est vide pour l&apos;instant.</p>;
  return (
    <div className="flex flex-col gap-3 text-[15px] leading-relaxed">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

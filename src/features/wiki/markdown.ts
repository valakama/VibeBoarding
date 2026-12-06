// Markdown limité des pages du wiki (colonne `content` des sources) : jamais de HTML, que des nœuds typés.
import { toVideo, type WikiVideo } from "./video";

export type WikiInline =
  | { type: "text"; text: string }
  | { type: "strong"; text: string }
  | { type: "link"; text: string; href: string };

export type CalloutVariant = "note" | "warning";

export type WikiBlock =
  | { type: "paragraph"; lines: WikiInline[][] }
  | { type: "heading"; level: 2 | 3; content: WikiInline[] }
  | { type: "list"; ordered: boolean; items: WikiInline[][] }
  | { type: "checklist"; items: { checked: boolean; content: WikiInline[] }[] }
  | { type: "callout"; variant: CalloutVariant; lines: WikiInline[][] }
  | { type: "image"; src: string; alt: string }
  | ({ type: "video" } & WikiVideo);

const INLINE_PATTERN = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

/**
 * Liens autorisés : http(s) ou chemin de l'app. Tout le reste (javascript:, data:…) reste du texte.
 * `//hôte` et `/\hôte` (lu `//` par les navigateurs) mènent vers un autre site : refusés.
 */
function isSafeHref(href: string): boolean {
  return /^(https?:\/\/|\/(?![/\\]))/i.test(href);
}

function pushText(nodes: WikiInline[], value: string) {
  if (value === "") return;
  const last = nodes.at(-1);
  if (last?.type === "text") last.text += value;
  else nodes.push({ type: "text", text: value });
}

function toInline(match: RegExpExecArray): WikiInline | null {
  const [, strong, label, href] = match;
  if (strong !== undefined) return { type: "strong", text: strong };
  return isSafeHref(href) ? { type: "link", text: label, href } : null;
}

function parseInline(line: string): WikiInline[] {
  const nodes: WikiInline[] = [];
  let cursor = 0;
  for (const match of line.matchAll(INLINE_PATTERN)) {
    pushText(nodes, line.slice(cursor, match.index));
    const node = toInline(match);
    if (node) nodes.push(node);
    else pushText(nodes, match[0]);
    cursor = match.index + match[0].length;
  }
  pushText(nodes, line.slice(cursor));
  return nodes;
}

type LineToken =
  | { kind: "blank" }
  | { kind: "block"; block: WikiBlock }
  | { kind: "item"; ordered: boolean; text: string }
  | { kind: "check"; checked: boolean; text: string }
  | { kind: "callout"; variant: CalloutVariant }
  | { kind: "quote"; text: string }
  | { kind: "text"; text: string };

/** Ligne qui ne contient qu'un lien (nu ou `[titre](url)`) vers une vidéo connue. */
function videoLine(line: string): WikiBlock | null {
  const link = /^\[([^\]]+)\]\((\S+)\)$/.exec(line);
  const [href, label] = link ? [link[2], link[1]] : [line, undefined];
  if (/\s/.test(href) || !isSafeHref(href)) return null;
  const video = toVideo(href, label);
  return video && { type: "video", ...video };
}

function imageLine(line: string): WikiBlock | null {
  const image = /^!\[([^\]]*)\]\((\S+)\)$/.exec(line);
  return image && isSafeHref(image[2]) ? { type: "image", src: image[2], alt: image[1] } : null;
}

function headingLine(line: string): WikiBlock | null {
  const heading = /^(#{2,3})\s+(.+)$/.exec(line);
  if (!heading) return null;
  return { type: "heading", level: heading[1].length === 2 ? 2 : 3, content: parseInline(heading[2]) };
}

const LINE_RULES: readonly ((line: string) => LineToken | null)[] = [
  (line) => (line === "" ? { kind: "blank" } : null),
  (line) => {
    const block = headingLine(line) ?? imageLine(line) ?? videoLine(line);
    return block && { kind: "block", block };
  },
  (line) => {
    const marker = /^>\s*\[!(NOTE|WARNING)\]$/i.exec(line);
    return marker && { kind: "callout", variant: marker[1].toLowerCase() === "note" ? "note" : "warning" };
  },
  (line) => {
    const quote = /^>\s?(.*)$/.exec(line);
    return quote && { kind: "quote", text: quote[1] };
  },
  (line) => {
    const check = /^[-*]\s+\[([ xX])\]\s+(.+)$/.exec(line);
    return check && { kind: "check", checked: check[1] !== " ", text: check[2] };
  },
  (line) => {
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    return bullet && { kind: "item", ordered: false, text: bullet[1] };
  },
  (line) => {
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    return numbered && { kind: "item", ordered: true, text: numbered[1] };
  },
];

function classify(raw: string): LineToken {
  const line = raw.trim();
  for (const rule of LINE_RULES) {
    const token = rule(line);
    if (token) return token;
  }
  return { kind: "text", text: line };
}

type Builder = { blocks: WikiBlock[]; previous: LineToken | null };

function appendText(builder: Builder, text: string) {
  const last = builder.blocks.at(-1);
  if (builder.previous?.kind === "text" && last?.type === "paragraph") last.lines.push(parseInline(text));
  else builder.blocks.push({ type: "paragraph", lines: [parseInline(text)] });
}

/** Une ligne `>` prolonge l'encadré en cours ; sans encadré, c'est du texte. */
function appendQuote(builder: Builder, text: string) {
  const last = builder.blocks.at(-1);
  const kind = builder.previous?.kind;
  if (last?.type === "callout" && (kind === "callout" || kind === "quote")) last.lines.push(parseInline(text));
  else appendText(builder, text);
}

function appendItem(builder: Builder, token: Extract<LineToken, { kind: "item" }>) {
  const last = builder.blocks.at(-1);
  const content = parseInline(token.text);
  if (builder.previous?.kind === "item" && last?.type === "list" && last.ordered === token.ordered) last.items.push(content);
  else builder.blocks.push({ type: "list", ordered: token.ordered, items: [content] });
}

function appendCheck(builder: Builder, token: Extract<LineToken, { kind: "check" }>) {
  const last = builder.blocks.at(-1);
  const item = { checked: token.checked, content: parseInline(token.text) };
  if (builder.previous?.kind === "check" && last?.type === "checklist") last.items.push(item);
  else builder.blocks.push({ type: "checklist", items: [item] });
}

function append(builder: Builder, token: LineToken) {
  switch (token.kind) {
    case "blank":
      return;
    case "block":
      return void builder.blocks.push(token.block);
    case "callout":
      return void builder.blocks.push({ type: "callout", variant: token.variant, lines: [] });
    case "item":
      return appendItem(builder, token);
    case "check":
      return appendCheck(builder, token);
    case "quote":
      return appendQuote(builder, token.text);
    default:
      return appendText(builder, token.text);
  }
}

/** Découpe le contenu d'une page en blocs à afficher. */
export function parseWikiMarkdown(content: string): WikiBlock[] {
  const builder: Builder = { blocks: [], previous: null };
  for (const raw of content.split(/\r?\n/)) {
    const token = classify(raw);
    append(builder, token);
    builder.previous = token;
  }
  return builder.blocks;
}

/** La page contient-elle un lecteur vidéo (icône dans la liste du wiki) ? */
export function hasVideo(content: string | null): boolean {
  return content !== null && parseWikiMarkdown(content).some((block) => block.type === "video");
}

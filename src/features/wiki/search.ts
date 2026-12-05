/** Page du wiki telle que l'affiche `/wiki` (sources simulées, pages « Référence »). */
export type WikiPage = {
  id: string;
  title: string;
  content: string | null;
  /** Nom de l'outil d'origine, ex. « Notion ». */
  source: string;
  url: string | null;
};

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

/** Recherche plein texte : chaque mot doit apparaître dans le titre ou le contenu (accents et casse ignorés). */
export function filterWikiPages<P extends WikiPage>(pages: readonly P[], query: string): P[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [...pages];
  return pages.filter((page) => {
    const haystack = normalize(`${page.title} ${page.content ?? ""}`);
    return words.every((word) => haystack.includes(word));
  });
}

/** Lien vers une page, ouverte directement dans le lecteur de `/wiki`. */
export function wikiPageHref(pageId: string): string {
  return `/wiki?page=${encodeURIComponent(pageId)}`;
}

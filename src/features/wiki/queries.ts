import { asc, eq } from "drizzle-orm";

import { db } from "@/db";
import { sourceItem } from "@/db/schema";
import { SOURCE_PROVIDER_LABELS } from "@/lib/domain";

import { wikiPageHref, type WikiPage } from "./search";

export type WikiReferencePage = {
  id: string;
  label: string;
  href: string;
};

/** Charge les pages marquées « Référence » des sources simulées (bloc de l'accueil). */
export async function getWikiReferencePages(): Promise<WikiReferencePage[]> {
  const rows = await db.query.sourceItem.findMany({
    columns: { id: true, title: true },
    with: { connection: { columns: { provider: true } } },
    where: eq(sourceItem.isReference, true),
    limit: 6,
  });

  return rows.map((row) => ({
    id: row.id,
    label: `${SOURCE_PROVIDER_LABELS[row.connection.provider]} · ${row.title}`,
    href: wikiPageHref(row.id),
  }));
}

/** Toutes les pages « Référence », avec leur contenu, pour la page `/wiki`. */
export async function getWikiPages(): Promise<WikiPage[]> {
  const rows = await db.query.sourceItem.findMany({
    columns: { id: true, title: true, content: true, url: true },
    with: { connection: { columns: { provider: true } } },
    where: eq(sourceItem.isReference, true),
    orderBy: [asc(sourceItem.title)],
  });

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    content: row.content,
    url: row.url,
    source: SOURCE_PROVIDER_LABELS[row.connection.provider],
  }));
}

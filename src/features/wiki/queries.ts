import { eq } from "drizzle-orm";

import { db } from "@/db";
import { sourceItem } from "@/db/schema";
import { SOURCE_PROVIDER_LABELS } from "@/lib/domain";

export type WikiReferencePage = {
  id: string;
  label: string;
  href: string;
};

/** Charge les pages marquées « Référence » des sources simulées. */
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
    href: "/wiki",
  }));
}

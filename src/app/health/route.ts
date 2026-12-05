import { sql } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";

// Sonde de santé pour Docker : vérifie que la base répond, sans rendu de page.
// 503 si elle ne répond pas : le conteneur passe en unhealthy au lieu de masquer la panne.
export async function GET() {
  await connection();
  try {
    await db.execute(sql`select 1`);
    return Response.json({ status: "ok" });
  } catch {
    return Response.json({ status: "db_unreachable" }, { status: 503 });
  }
}

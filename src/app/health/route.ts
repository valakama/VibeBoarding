import { connection } from "next/server";

// Sonde de santé pour Docker : répond à chaque requête, sans rendu de page.
export async function GET() {
  await connection();
  return Response.json({ status: "ok" });
}

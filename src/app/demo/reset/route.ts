// POST /demo/reset : remet les données de démo dans l'état du seed, entre deux battles.
// POST uniquement : un aperçu de lien ou une prélecture (GET) ne doit rien vider.
// Les sessions sont vidées avec le reste : tout le monde est déconnecté, c'est voulu.
import { connection, NextResponse } from "next/server";

import { db } from "@/db";
import { isDemoMode } from "@/lib/auth/demo-mode";
import { relativeRedirect } from "@/lib/auth/relative-redirect";
import { resetDemo } from "@/lib/demo/reset-demo";

export async function POST() {
  await connection();
  if (!isDemoMode()) return new NextResponse("Remise à zéro de démo désactivée.", { status: 404 });

  try {
    await resetDemo(db);
  } catch (error) {
    console.error("Remise à zéro de la démo échouée", error);
    return relativeRedirect("/demo/login?reinitialise=echec", 303);
  }
  return relativeRedirect("/demo/login?reinitialise=1", 303);
}

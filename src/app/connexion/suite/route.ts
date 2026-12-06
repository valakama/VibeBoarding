// GET /connexion/suite : retour de la connexion Google (callbackURL de Better Auth).
// Envoie l'utilisateur sur sa page d'arrivée, calculée côté serveur.
import { connection } from "next/server";

import { relativeRedirect } from "@/lib/auth/relative-redirect";
import { getCurrentUser, homePathForUser, SIGN_IN_PATH } from "@/lib/auth/session";

export async function GET() {
  await connection();
  const user = await getCurrentUser();
  if (!user) return relativeRedirect(SIGN_IN_PATH);
  return relativeRedirect(await homePathForUser(user));
}

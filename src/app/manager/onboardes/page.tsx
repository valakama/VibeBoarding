import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";

/** Pas de page dédiée : la liste des onboardés vit sur le tableau de bord (lien des notifications « Brouillon prêt à relire »). */
export default async function ManagerOnboardeesPage() {
  await requireRole("manager");
  redirect("/manager#onboardes");
}

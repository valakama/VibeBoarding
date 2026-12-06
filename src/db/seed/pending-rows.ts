// Onboardés pas encore actifs : Nina (invitée), Paul (profil validé), Sofia (brouillon prêt).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import type { SeedContext } from "./context";
import { addDays, at } from "./dates";
import type { MissionSeed } from "./data/journeys";
import { addMissions, baseOnboarding, naturalDue, produitMission as T, profileFor } from "./journey-tools";

export const NINA_CV_PATH = join(process.cwd(), "src/db/seed/files/cv-nina-rousseau.pdf");

/** Nina Rousseau : invitée, CV joint, profil à faire. */
function seedNina(ctx: SeedContext) {
  const base = baseOnboarding(ctx, "nina", addDays(ctx.today, 5));
  const invitedAt = at(addDays(ctx.today, -2), 10, 30);
  ctx.rows.onboarding.push({ ...base, status: "invited", invitedAt, createdAt: invitedAt });
  if (!existsSync(NINA_CV_PATH)) return;
  ctx.rows.cvDocument.push({
    id: ctx.uid(),
    onboardingId: base.id,
    fileName: "cv-nina-rousseau.pdf",
    mimeType: "application/pdf",
    data: readFileSync(NINA_CV_PATH),
    uploadedByUserId: ctx.userId.get("claire")!,
  });
}

/** Paul Lefèvre : profil validé, génération à lancer. */
function seedPaul(ctx: SeedContext) {
  const base = baseOnboarding(ctx, "paul", addDays(ctx.today, 12));
  const invitedAt = at(addDays(ctx.today, -4), 9, 45);
  const validatedAt = at(addDays(ctx.today, -1), 18, 20);
  ctx.rows.onboarding.push({
    ...base,
    status: "profile_validated",
    invitedAt,
    profileValidatedAt: validatedAt,
    createdAt: invitedAt,
  });
  profileFor(ctx, "paul", base.id, { validatedAt, extractedAt: at(addDays(ctx.today, -3), 20) });
}

function sofiaDraft(): MissionSeed[] {
  return [
    T("Configurer tes accès aux outils"),
    T("Compléter ton dossier RH et ta mutuelle"),
    T("Suivre la formation sécurité"),
    {
      ...T("Lire la charte d'architecture front-end"),
      title: "Lire le plan de test de la v2",
      description: "Lis le plan de test de la v2 du tableau de bord et liste les zones à risque.",
      why: "La v2 est la priorité du trimestre : la qualité doit suivre.",
      source: "notion-contribution",
    },
    {
      ...T("Corriger un premier ticket « good first issue »"),
      title: "Écrire tes premiers tests end-to-end",
      description: "Automatise le parcours de connexion avec Playwright.",
      why: "Les tests end-to-end sécurisent chaque release.",
      referent: "alexandre",
    },
    T("Présenter ta contribution à la démo de sprint"),
    T("Suivre une release de bout en bout"),
    T("Atelier roadmap avec les Sales"),
  ].map((m) => (m.period === "before_arrival" ? { ...m, period: "week_1" as const } : m));
}

/** Sofia Martins : brouillon prêt à relire. */
function seedSofia(ctx: SeedContext) {
  const { today } = ctx;
  const arrival = addDays(today, 8);
  const base = baseOnboarding(ctx, "sofia", arrival);
  const invitedAt = at(addDays(today, -6), 11);
  ctx.rows.onboarding.push({
    ...base,
    status: "draft_ready",
    buddyPersonId: ctx.personId.get("lucie")!,
    invitedAt,
    profileValidatedAt: at(addDays(today, -1), 9, 10),
    draftGeneratedAt: at(addDays(today, -1), 9, 12),
    createdAt: invitedAt,
  });
  profileFor(ctx, "sofia", base.id, { validatedAt: at(addDays(today, -1), 9, 10), extractedAt: at(addDays(today, -5), 19) });
  const objectiveId = ctx.uid();
  ctx.rows.objective.push({
    id: objectiveId,
    kind: "personal",
    onboardingId: base.id,
    title: "Mettre en place les tests end-to-end de la v2 d'ici 3 mois",
  });
  const missions = sofiaDraft().map((m) => ({ ...m, status: "todo" as const, due: naturalDue(ctx, arrival, m.period) }));
  addMissions(ctx, { key: "sofia", onboardingId: base.id, personalObjectiveId: objectiveId }, missions);
}

export function seedPendingOnboardees(ctx: SeedContext) {
  seedNina(ctx);
  seedPaul(ctx);
  seedSofia(ctx);
}

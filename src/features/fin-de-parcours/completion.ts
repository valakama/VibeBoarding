import { z } from "zod";

import type { FinalTips, MissionStatus } from "@/db/schema";
import type { GenerateStructuredParams, StructuredResult } from "@/lib/ai";
import { daysBetween, toIsoDate, type IsoDate } from "@/lib/domain";
import type { NotifyInput } from "@/lib/notify";

// ── Règles ─────────────────────────────────────────────────────────────────

/** La fête a lieu une seule fois : toutes les missions terminées, `celebratedAt` encore vide. */
export function shouldCelebrate(input: {
  missions: readonly { status: MissionStatus }[];
  celebratedAt: Date | null;
}): boolean {
  if (input.celebratedAt !== null || input.missions.length === 0) return false;
  return input.missions.every((m) => m.status === "done");
}

export type RecapItem = { value: string; label: string };

function plural(count: number, singular: string, pluralForm: string): string {
  return count > 1 ? pluralForm : singular;
}

/** Récap de la page `/bravo` : missions terminées, durée du parcours, retours donnés. */
export function journeyRecap(input: {
  missions: readonly { status: MissionStatus }[];
  arrivalDate: IsoDate | null;
  completedAt: Date | null;
  feedbackCount: number;
}): RecapItem[] {
  const done = input.missions.filter((m) => m.status === "done").length;
  const items: RecapItem[] = [
    { value: String(done), label: plural(done, "mission terminée", "missions terminées") },
  ];
  if (input.arrivalDate && input.completedAt) {
    const days = Math.max(0, daysBetween(input.arrivalDate, toIsoDate(input.completedAt)));
    items.push({ value: String(days), label: plural(days, "jour de parcours", "jours de parcours") });
  }
  items.push({
    value: String(input.feedbackCount),
    label: plural(input.feedbackCount, "retour donné", "retours donnés"),
  });
  return items;
}

// ── Conseils pour la suite ─────────────────────────────────────────────────

export const TIPS_COUNT = 3;

/** Conseils fixes, utilisés sans clé d'API ou si l'IA échoue : la démo ne casse jamais. */
export const FALLBACK_TIPS: FinalTips = [
  {
    title: "Garde le rythme des points avec ton manager",
    body: "Ton parcours est fini, pas ton intégration. Propose un point toutes les deux semaines pour fixer tes priorités des prochains mois.",
  },
  {
    title: "Partage ce que tu as appris",
    body: "Note ce qui t'a manqué ou aidé pendant ton arrivée et propose-le pour le prochain parcours : la prochaine recrue te dira merci.",
  },
  {
    title: "Deviens le buddy de quelqu'un",
    body: "Tu sais maintenant à qui poser chaque question. Accompagner la prochaine arrivée est la meilleure façon d'ancrer ce que tu sais.",
  },
];

export const finalTipsSchema = z.object({
  tips: z.array(z.object({ title: z.string(), body: z.string() })),
});

export type FinalTipsOutput = z.infer<typeof finalTipsSchema>;

export type TipsContext = {
  firstName: string;
  jobTitle: string | null;
  teamName: string | null;
  skills: readonly string[];
  threeMonthGoals: string | null;
  missions: readonly string[];
  feedbackComments: readonly string[];
};

export const TIPS_SYSTEM = [
  "Tu es Bado, la mascotte bienveillante de VibeBoarding, l'outil d'intégration de Nébula.",
  `Une nouvelle recrue vient de terminer son parcours d'intégration. Donne-lui exactement ${TIPS_COUNT} conseils pour la suite.`,
  "Chaque conseil : un titre court (8 mots au plus) et 1 ou 2 phrases concrètes, au tutoiement, en français.",
  "Appuie-toi sur son métier, ses objectifs, ses missions et ses retours. N'invente ni personne ni document.",
].join("\n");

function list(items: readonly string[]): string {
  return items.length === 0 ? "(aucun)" : items.map((item) => `- ${item}`).join("\n");
}

export function tipsPrompt(context: TipsContext): string {
  return [
    `Prénom : ${context.firstName}`,
    `Poste : ${context.jobTitle ?? "non précisé"}`,
    `Équipe : ${context.teamName ?? "non précisée"}`,
    `Compétences : ${context.skills.length > 0 ? context.skills.join(", ") : "non précisées"}`,
    `Objectifs à trois mois : ${context.threeMonthGoals ?? "non précisés"}`,
    `Missions terminées :\n${list(context.missions)}`,
    `Ses commentaires sur les missions :\n${list(context.feedbackComments)}`,
  ].join("\n\n");
}

/** Exactement trois conseils : ceux de l'IA d'abord, complétés par le repli si besoin. */
function exactlyThree(tips: FinalTips): FinalTips {
  const usable = tips.filter((tip) => tip.title.trim() && tip.body.trim()).slice(0, TIPS_COUNT);
  return [...usable, ...FALLBACK_TIPS.slice(usable.length)];
}

// ── Effets ─────────────────────────────────────────────────────────────────

export type CompletionDeps = {
  /** Passe le parcours en `completed` ; `false` s'il l'était déjà (rien à refaire). */
  markCompleted(onboardingId: string, at: Date): Promise<boolean>;
  notify(userId: string, input: NotifyInput): Promise<unknown>;
  saveTips(onboardingId: string, tips: FinalTips): Promise<void>;
  generate(params: GenerateStructuredParams<FinalTipsOutput>): Promise<StructuredResult<FinalTipsOutput>>;
  now(): Date;
};

function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName;
}

/** Termine le parcours et prévient le manager, une seule fois. */
export async function completeJourney(
  onboarding: { id: string; onboardeeName: string; managerUserId: string | null },
  deps: Pick<CompletionDeps, "markCompleted" | "notify" | "now">,
): Promise<void> {
  const transitioned = await deps.markCompleted(onboarding.id, deps.now());
  if (!transitioned || !onboarding.managerUserId) return;
  await deps.notify(onboarding.managerUserId, {
    kind: "journey_completed",
    title: `${firstName(onboarding.onboardeeName)} a terminé son parcours`,
    body: `${onboarding.onboardeeName} a terminé toutes ses missions d'intégration.`,
    href: `/manager/onboardes/${onboarding.id}`,
  });
}

/** Les trois conseils de fin de parcours : déjà enregistrés, sinon générés (IA ou repli) puis enregistrés. */
export async function ensureFinalTips(
  onboarding: { id: string; finalTips: FinalTips | null; context: TipsContext },
  deps: Pick<CompletionDeps, "generate" | "saveTips">,
): Promise<FinalTips> {
  if (onboarding.finalTips && onboarding.finalTips.length >= TIPS_COUNT) return onboarding.finalTips;

  const { data } = await deps.generate({
    system: TIPS_SYSTEM,
    content: tipsPrompt(onboarding.context),
    schema: finalTipsSchema,
    effort: "low",
    maxTokens: 2_000,
    fallback: () => ({ tips: FALLBACK_TIPS }),
  });
  const tips = exactlyThree(data.tips);
  await deps.saveTips(onboarding.id, tips);
  return tips;
}

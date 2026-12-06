// Michel Durand : la planche Main, « Jour 4 ».
import type { SeedContext } from "./context";
import { addBusinessDays, addDays, at } from "./dates";
import type { Period } from "./data/journeys";
import { activeOnboarding, addMissions, type PlannedMission, produitMission as T } from "./journey-tools";

function michelMissions(today: Date): PlannedMission[] {
  return [
    {
      ...T("Configurer tes accès aux outils"),
      period: "week_1",
      title: "Configurer ton environnement de développement",
      description: "Installe ton poste en suivant la page Notion « Setup poste dev ».",
      why: "Tu pourras lancer l'application et contribuer dès ta première semaine.",
      source: "notion-setup-dev",
      referent: "yanis",
      status: "done",
      due: addDays(today, -2),
      completedAt: at(addDays(today, -2), 16, 10),
    },
    {
      ...T("Rencontrer chaque membre de ton équipe"),
      kind: "personal",
      period: "week_1",
      title: "Rencontrer Sarah, ta référente design",
      description: "Prends 30 minutes avec Sarah pour découvrir le design system.",
      why: "Sarah valide les composants que tu vas coder.",
      source: undefined,
      referent: "sarah",
      status: "done",
      due: addDays(today, -1),
      completedAt: at(addDays(today, -1), 14, 30),
    },
    {
      ...T("Lire la charte d'architecture front-end"),
      period: "week_1",
      title: "Lire la charte d’architecture front-end",
      status: "todo",
      due: addBusinessDays(today, 1),
    },
    { ...T("Compléter ton dossier RH et ta mutuelle"), status: "todo", due: addBusinessDays(today, -1) },
    { ...T("Corriger un premier ticket « good first issue »"), status: "todo", due: addBusinessDays(today, 4) },
    { ...T("Présenter ta contribution à la démo de sprint"), status: "todo", due: addBusinessDays(today, 5) },
  ];
}

const MICHEL_EVENTS = [
  { title: "Point d'équipe Produit", day: 1, start: [9, 30], end: [10, 0], location: "Google Meet", mission: null },
  { title: "Formation sécurité et accès", day: 2, start: [14, 0], end: [15, 0], location: "Salle Orion", mission: "Configurer ton environnement de développement" },
  { title: "1:1 avec Claire", day: 4, start: [11, 0], end: [11, 30], location: "Bureau de Claire", mission: null },
  { title: "Démo de sprint", day: 5, start: [16, 0], end: [17, 0], location: "Open space", mission: "Présenter ta contribution à la démo de sprint" },
] as const;

function addMichelEvents(ctx: SeedContext, onboardingId: string, missionIds: Map<string, string>) {
  for (const e of MICHEL_EVENTS) {
    const day = addBusinessDays(ctx.today, e.day);
    ctx.rows.calendarEvent.push({
      id: ctx.uid(),
      onboardingId,
      missionId: e.mission ? missionIds.get(e.mission)! : null,
      title: e.title,
      startsAt: at(day, e.start[0], e.start[1]),
      endsAt: at(day, e.end[0], e.end[1]),
      location: e.location,
      provider: "calendar",
    });
  }
}

export function seedMichel(ctx: SeedContext) {
  const michel = activeOnboarding(ctx, "michel", addDays(ctx.today, -3), "yanis");
  const target = {
    key: "michel",
    onboardingId: michel.onboardingId,
    periods: ["before_arrival", "week_1", "weeks_2_3", "month_2"] as Period[],
    personalObjectiveId: michel.objectiveId,
  };
  const missionIds = addMissions(ctx, target, michelMissions(ctx.today));
  ctx.rows.missionFeedback.push({
    id: ctx.uid(),
    missionId: missionIds.get("Configurer ton environnement de développement")!,
    onboardingId: michel.onboardingId,
    useful: true,
    comment: "La page Notion était très claire, tout a marché du premier coup.",
  });
  addMichelEvents(ctx, michel.onboardingId, missionIds);
  return { onboardingId: michel.onboardingId, missionIds };
}

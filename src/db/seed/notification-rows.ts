// Notifications de Michel (onboardé) et de Claire (manager Produit).
import type { SeedContext } from "./context";
import { addHours } from "./dates";

type NotificationSeed = {
  kind: string;
  title: string;
  body: string;
  href: string;
  hoursAgo: number;
  read?: boolean;
};

function notify(ctx: SeedContext, userId: string, n: NotificationSeed) {
  const createdAt = addHours(ctx.now, -n.hoursAgo);
  ctx.rows.notification.push({
    id: ctx.uid(),
    userId,
    kind: n.kind,
    title: n.title,
    body: n.body,
    href: n.href,
    readAt: n.read ? addHours(createdAt, 1) : null,
    createdAt,
  });
}

type NotificationTargets = {
  michelMissionIds: Map<string, string>;
  activeOnboardingIds: Map<string, string>;
};

function michelNotifications(missionIds: Map<string, string>): NotificationSeed[] {
  return [
    { kind: "welcome", title: "Bienvenue chez Nébula !", body: "Ton parcours d'intégration est prêt.", href: "/", hoursAgo: 80, read: true },
    {
      kind: "mission_due",
      title: "Mission en retard",
      body: "« Compléter ton dossier RH et ta mutuelle » était prévue hier.",
      href: `/missions/${missionIds.get("Compléter ton dossier RH et ta mutuelle")}`,
      hoursAgo: 3,
    },
    { kind: "event", title: "Demain : point d'équipe Produit", body: "09:30 – 10:00 · Google Meet", href: "/agenda", hoursAgo: 5 },
    { kind: "buddy", title: "Yanis est ton buddy", body: "N'hésite pas à lui écrire sur Slack pour toute question.", href: "/organigramme", hoursAgo: 30 },
  ];
}

function claireNotifications(onboardingIds: Map<string, string>): NotificationSeed[] {
  const amina = `/manager/onboardes/${onboardingIds.get("amina")!}`;
  const ines = `/manager/onboardes/${onboardingIds.get("ines")!}`;
  return [
    { kind: "deliverable_submitted", title: "Livrable à valider", body: "Amina Diallo a déposé « Corriger un premier ticket « good first issue » ».", href: amina, hoursAgo: 6 },
    { kind: "deliverable_submitted", title: "Livrable à valider", body: "Inès Lambert a déposé « Atelier roadmap avec les Sales ».", href: ines, hoursAgo: 20 },
    { kind: "draft_ready", title: "Brouillon prêt à relire", body: "Le parcours de Sofia Martins a été généré.", href: "/manager/onboardes", hoursAgo: 26 },
    { kind: "late_missions", title: "3 missions en retard", body: "Amina Diallo a 3 missions en retard, dont une de plus de 3 jours ouvrés.", href: amina, hoursAgo: 2 },
    { kind: "weekly", title: "Résumé de la semaine", body: "4 onboardés actifs dans l'équipe Produit.", href: "/manager", hoursAgo: 72, read: true },
  ];
}

export function seedNotifications(ctx: SeedContext, targets: NotificationTargets) {
  const michel = ctx.userId.get("michel")!;
  const claire = ctx.userId.get("claire")!;
  for (const n of michelNotifications(targets.michelMissionIds)) notify(ctx, michel, n);
  for (const n of claireNotifications(targets.activeOnboardingIds)) notify(ctx, claire, n);
}

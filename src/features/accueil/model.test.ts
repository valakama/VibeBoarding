import { describe, expect, it } from "vitest";

import {
  buildHeaderViewModel,
  buildMissionItems,
  buildParcoursViewModel,
  filterMissions,
  shouldRedirectFromAccueil,
  type AccueilMissionInput,
  type AccueilStageInput,
} from "./model";

const TODAY = "2026-12-05";

const MICHEL_STAGES: AccueilStageInput[] = [
  { id: "s0", period: "before_arrival", title: "Préparer ton arrivée", position: 0 },
  { id: "s1", period: "week_1", title: "Découvrir Nébula", position: 1 },
  { id: "s2", period: "weeks_2_3", title: "Première contribution", position: 2 },
  { id: "s3", period: "month_2", title: "Autonomie", position: 3 },
];

const MICHEL_MISSIONS: AccueilMissionInput[] = [
  {
    id: "m1",
    stageId: "s1",
    position: 0,
    title: "Configurer ton environnement de développement",
    kind: "personal",
    validationType: "self",
    status: "done",
    dueDate: "2026-12-03",
    completedAt: new Date("2026-12-03T15:10:00Z"),
    sources: [{ id: "src1", provider: "notion", title: "Setup poste dev" }],
  },
  {
    id: "m2",
    stageId: "s1",
    position: 1,
    title: "Rencontrer Sarah, ta référente design",
    kind: "personal",
    validationType: "self",
    status: "done",
    dueDate: "2026-12-04",
    completedAt: new Date("2026-12-04T13:30:00Z"),
    sources: [],
  },
  {
    id: "m3",
    stageId: "s1",
    position: 2,
    title: "Lire la charte d’architecture front-end",
    kind: "personal",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-07",
    completedAt: null,
    sources: [{ id: "src2", provider: "notion", title: "Charte front" }],
  },
  {
    id: "m4",
    stageId: "s1",
    position: 3,
    title: "Compléter ton dossier RH et ta mutuelle",
    kind: "personal",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-04",
    completedAt: null,
    sources: [{ id: "src3", provider: "drive", title: "Dossier RH" }],
  },
  {
    id: "m5",
    stageId: "s2",
    position: 4,
    title: "Corriger un premier ticket « good first issue »",
    kind: "team",
    validationType: "manager",
    status: "todo",
    dueDate: "2026-12-10",
    completedAt: null,
    sources: [{ id: "src4", provider: "notion", title: "Guide de contribution" }],
  },
  {
    id: "m6",
    stageId: "s2",
    position: 5,
    title: "Présenter ta contribution à la démo de sprint",
    kind: "team",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-11",
    completedAt: null,
    sources: [{ id: "src5", provider: "slack", title: "#produit" }],
  },
];

describe("shouldRedirectFromAccueil", () => {
  it("redirige quand l'onboarding est absent ou avant activation", () => {
    expect(shouldRedirectFromAccueil(null)).toBe(true);
    expect(shouldRedirectFromAccueil("invited")).toBe(true);
    expect(shouldRedirectFromAccueil("profile_validated")).toBe(true);
    expect(shouldRedirectFromAccueil("generating")).toBe(true);
    expect(shouldRedirectFromAccueil("draft_ready")).toBe(true);
  });

  it("laisse passer les onboardings actifs ou terminés", () => {
    expect(shouldRedirectFromAccueil("active")).toBe(false);
    expect(shouldRedirectFromAccueil("completed")).toBe(false);
  });
});

describe("buildHeaderViewModel", () => {
  it("formate le jour d'intégration, le prénom et le sous-titre pour Michel", () => {
    expect(
      buildHeaderViewModel({
        firstName: "Michel",
        companyName: "Nébula",
        arrivalDate: "2026-12-02",
        today: TODAY,
        jobTitle: "Développeur front-end",
        teamName: "Produit",
        managerName: "Claire Petit",
      }),
    ).toEqual({
      eyebrow: "Jour 4 de ton intégration chez Nébula",
      title: "Bonjour Michel",
      subtitle: "Développeur front-end · Équipe Produit · Manager : Claire Petit",
    });
  });

  it("gère l'absence de date d'arrivée ou de manager", () => {
    expect(
      buildHeaderViewModel({
        firstName: "Camille",
        companyName: "Nébula",
        arrivalDate: null,
        today: TODAY,
        jobTitle: null,
        teamName: "Produit",
        managerName: null,
      }),
    ).toEqual({
      eyebrow: null,
      title: "Bonjour Camille",
      subtitle: "Équipe Produit",
    });
  });
});

describe("buildParcoursViewModel", () => {
  it("calcule 33 % (2 sur 6), Semaine 1 en cours et la prochaine mission recommandée", () => {
    const vm = buildParcoursViewModel({
      companyName: "Nébula",
      stages: MICHEL_STAGES,
      missions: MICHEL_MISSIONS,
      prerequisites: [{ missionId: "m6", prerequisiteMissionId: "m5" }],
    });

    expect(vm.percent).toBe(33);
    expect(vm.doneLabel).toBe("2 missions terminées sur 6");
    expect(vm.aiCaption).toBe("Généré par l'IA à partir de ton profil et du contexte Nébula");
    expect(vm.stages).toEqual([
      { period: "Avant l'arrivée", title: "Préparer ton arrivée", state: "done" },
      {
        period: "Semaine 1",
        title: "Découvrir Nébula",
        state: "current",
        detail: "En cours · 2 missions sur 4",
      },
      { period: "Semaines 2 à 3", title: "Première contribution", state: "upcoming" },
      { period: "Mois 2", title: "Autonomie", state: "upcoming" },
    ]);
    expect(vm.nextMission?.id).toBe("m3");
    expect(vm.nextMission?.title).toBe("Lire la charte d’architecture front-end");
  });
});

describe("buildMissionItems et filterMissions", () => {
  const items = buildMissionItems({
    missions: MICHEL_MISSIONS,
    stages: MICHEL_STAGES,
    prerequisites: [{ missionId: "m6", prerequisiteMissionId: "m5" }],
    teamName: "Produit",
    today: TODAY,
  });

  it("identifie les statuts, cases à cocher self, livrables manager et prérequis non bloquants", () => {
    const m1 = items.find((m) => m.id === "m1")!;
    const m4 = items.find((m) => m.id === "m4")!;
    const m5 = items.find((m) => m.id === "m5")!;
    const m6 = items.find((m) => m.id === "m6")!;

    expect(m1.displayStatus).toBe("done");
    expect(m1.canToggleSelf).toBe(true);
    expect(m1.sources).toEqual([{ id: "src1", label: "Notion · Setup poste dev", href: "/wiki" }]);

    expect(m4.displayStatus).toBe("late");
    expect(m4.canToggleSelf).toBe(true);

    expect(m5.canToggleSelf).toBe(false);
    expect(m5.needsDeliverable).toBe(true);
    expect(m5.kindLabel).toBe("Équipe Produit");

    expect(m6.prerequisiteWarnings).toEqual([
      "Fortement recommandé : fais d'abord « Corriger un premier ticket « good first issue » »",
    ]);
  });

  it("filtre correctement Toutes, Personnelles et Équipe", () => {
    expect(filterMissions(items, "all")).toHaveLength(6);
    expect(filterMissions(items, "personal").every((m) => m.kind === "personal")).toBe(true);
    expect(filterMissions(items, "team").map((m) => m.id)).toEqual(["m5", "m6"]);
  });
});

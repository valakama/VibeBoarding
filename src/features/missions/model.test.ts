import { describe, expect, it } from "vitest";

import {
  buildMissionDetailViewModel,
  buildParcoursPageViewModel,
  filterParcoursMissions,
  validateDeliverableInput,
  type ParcoursMissionInput,
  type ParcoursObjectiveInput,
  type ParcoursStageInput,
} from "./model";

const TODAY = "2026-12-05";

const STAGES: ParcoursStageInput[] = [
  { id: "s0", period: "before_arrival", title: "Préparer ton arrivée", objective: "Avoir tes accès", position: 0 },
  { id: "s1", period: "week_1", title: "Découvrir Nébula", objective: "Comprendre le produit", position: 1 },
  { id: "s2", period: "weeks_2_3", title: "Première contribution", objective: "Livrer une PR", position: 2 },
];

const OBJECTIVES: ParcoursObjectiveInput[] = [
  { id: "obj-p", kind: "personal", title: "Être autonome en front-end" },
  { id: "obj-t", kind: "team", title: "Livrer la v2 du tableau de bord" },
];

const MISSIONS: ParcoursMissionInput[] = [
  {
    id: "m1",
    stageId: "s1",
    position: 0,
    title: "Configurer ton environnement",
    kind: "personal",
    validationType: "self",
    status: "done",
    dueDate: "2026-12-03",
    completedAt: new Date("2026-12-03T15:10:00Z"),
    objectiveId: "obj-p",
    tags: [{ id: "tag-outils", label: "Outils" }],
  },
  {
    id: "m2",
    stageId: "s1",
    position: 1,
    title: "Compléter ton dossier RH",
    kind: "personal",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-04",
    completedAt: null,
    objectiveId: "obj-p",
    tags: [{ id: "tag-culture", label: "Culture" }],
  },
  {
    id: "m3",
    stageId: "s2",
    position: 2,
    title: "Corriger un premier ticket « good first issue »",
    kind: "team",
    validationType: "manager",
    status: "todo",
    dueDate: "2026-12-10",
    completedAt: null,
    objectiveId: "obj-t",
    tags: [{ id: "tag-tech", label: "Technique" }],
  },
];

describe("buildParcoursPageViewModel et filterParcoursMissions", () => {
  it("calcule l'avancement global, les objectifs et les étapes", () => {
    const vm = buildParcoursPageViewModel({
      stages: STAGES,
      missions: MISSIONS,
      objectives: OBJECTIVES,
      teamName: "Produit",
      today: TODAY,
    });

    expect(vm.progress).toEqual({ done: 1, total: 3, percent: 33 });
    expect(vm.objectives).toEqual([
      { id: "obj-p", kind: "personal", kindLabel: "Personnel", title: "Être autonome en front-end", done: 1, total: 2, percent: 50, reached: false },
      { id: "obj-t", kind: "team", kindLabel: "Équipe", title: "Livrer la v2 du tableau de bord", done: 0, total: 1, percent: 0, reached: false },
    ]);
    expect(vm.stages.map((s) => s.state)).toEqual(["done", "current", "upcoming"]);
    expect(vm.stages[1].objective).toBe("Comprendre le produit");
    expect(vm.tags.map((t) => t.label)).toEqual(["Culture", "Outils", "Technique"]);
  });

  it("filtre les missions par type, tag et statut", () => {
    const vm = buildParcoursPageViewModel({
      stages: STAGES,
      missions: MISSIONS,
      objectives: OBJECTIVES,
      teamName: "Produit",
      today: TODAY,
    });
    const allMissions = vm.stages.flatMap((s) => s.missions);

    expect(filterParcoursMissions(allMissions, { kind: "team", tagId: "all", status: "all" })).toHaveLength(1);
    expect(filterParcoursMissions(allMissions, { kind: "all", tagId: "tag-outils", status: "all" })).toHaveLength(1);
    expect(filterParcoursMissions(allMissions, { kind: "all", tagId: "all", status: "late" }).map((m) => m.id)).toEqual(["m2"]);
  });
});

describe("buildMissionDetailViewModel", () => {
  it("construit les détails, prérequis non bloquants, sources et capacités d'action", () => {
    const detail = buildMissionDetailViewModel({
      mission: {
        id: "m3",
        stageId: "s2",
        title: "Corriger un premier ticket « good first issue »",
        description: "Ouvre ta première PR.",
        why: "Découvrir la revue de code.",
        kind: "team",
        validationType: "manager",
        status: "returned",
        dueDate: "2026-12-10",
        completedAt: null,
        deliverableUrl: "https://github.com/nebula/app/pull/1",
        deliverableNote: "Premier essai",
        managerComment: "Ajoute un test unitaire.",
        objectiveTitle: "Livrer la v2 du tableau de bord",
        tags: [{ id: "tag-tech", label: "Technique" }],
        referent: {
          id: "p-yanis",
          fullName: "Yanis Roux",
          jobTitle: "Développeur back-end",
          email: "yanis.roux@nebula.example",
          contactTopics: ["API", "Base de données"],
        },
        sources: [
          { id: "src1", provider: "notion", title: "Guide de contribution", content: "Ligne 1\nLigne 2", isReference: true },
        ],
        calendarEvents: [],
      },
      stages: STAGES,
      allMissions: MISSIONS,
      prerequisites: [{ missionId: "m3", prerequisiteMissionId: "m2" }],
      feedback: null,
      teamName: "Produit",
      today: TODAY,
    });

    expect(detail.displayStatus).toBe("returned");
    expect(detail.canToggleSelf).toBe(false);
    expect(detail.canSubmit).toBe(true);
    expect(detail.canGiveFeedback).toBe(false);
    expect(detail.managerComment).toBe("Ajoute un test unitaire.");
    expect(detail.prerequisites).toEqual([
      { id: "m2", title: "Compléter ton dossier RH", message: "Prérequis fortement recommandé : « Compléter ton dossier RH »" },
    ]);
    expect(detail.sources[0].label).toBe("Notion · Guide de contribution");
    expect(detail.referent?.topicsLabel).toBe("API, Base de données");
  });
});

describe("validateDeliverableInput", () => {
  it("valide une URL http(s) et refuse une URL vide ou invalide", () => {
    expect(validateDeliverableInput({ url: "", note: "ok" })).toEqual({
      ok: false,
      error: "Indique le lien vers ton livrable (https://…).",
    });
    expect(validateDeliverableInput({ url: "notaurl", note: "" })).toEqual({
      ok: false,
      error: "Le lien doit commencer par http:// ou https://.",
    });
    expect(
      validateDeliverableInput({ url: " https://github.com/nebula/app/pull/42 ", note: "  Prêt  " }),
    ).toEqual({
      ok: true,
      url: "https://github.com/nebula/app/pull/42",
      note: "Prêt",
    });
  });
});

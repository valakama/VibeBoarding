import { describe, expect, it } from "vitest";

import {
  problemMissionsStats,
  referentLoadStats,
  satisfactionStats,
  stageTimeStats,
  type QualityFeedback,
  type QualityOnboardingStages,
  type QualityReferentMission,
} from "./stats";

const TODAY = "2026-12-05";

const SAMPLE_ONBOARDINGS: QualityOnboardingStages[] = [
  {
    arrivalDate: "2026-11-01",
    activatedAt: "2026-11-01",
    stages: [
      {
        period: "before_arrival",
        position: 0,
        missions: [{ status: "done", completedAt: "2026-11-03" }],
      },
      {
        period: "week_1",
        position: 1,
        missions: [{ status: "done", completedAt: "2026-11-15" }],
      },
    ],
  },
  {
    arrivalDate: "2026-11-10",
    activatedAt: "2026-11-10",
    stages: [
      {
        period: "before_arrival",
        position: 0,
        missions: [{ status: "done", completedAt: "2026-11-14" }],
      },
      {
        period: "week_1",
        position: 1,
        missions: [{ status: "done", completedAt: "2026-11-24" }],
      },
    ],
  },
];

const SAMPLE_FEEDBACKS: QualityFeedback[] = [
  {
    missionTitle: "Lire le guide sécurité",
    useful: false,
    comment: "Document trop long et daté.",
    createdAt: "2026-11-10",
    teamName: "Produit",
  },
  {
    missionTitle: "Lire le guide sécurité",
    useful: false,
    comment: "Pas à jour avec les nouveaux accès.",
    createdAt: "2026-12-01",
    teamName: "Data",
  },
  {
    missionTitle: "Configurer le VPN",
    useful: false,
    comment: "Lien cassé dans la doc.",
    createdAt: "2026-12-02",
    teamName: "Produit",
  },
  {
    missionTitle: "Café d'équipe",
    useful: true,
    comment: "Super accueil !",
    createdAt: "2026-11-15",
    teamName: "Produit",
  },
  {
    missionTitle: "Café d'équipe",
    useful: true,
    comment: null,
    createdAt: "2026-12-03",
    teamName: "Data",
  },
];

const SAMPLE_REFERENTS: QualityReferentMission[] = [
  {
    referentId: "p-sarah",
    referentName: "Sarah Benali",
    referentJobTitle: "IT",
    date: "2026-11-20",
  },
  {
    referentId: "p-sarah",
    referentName: "Sarah Benali",
    referentJobTitle: "IT",
    date: "2026-12-01",
  },
  {
    referentId: "p-claire",
    referentName: "Claire Petit",
    referentJobTitle: "Manager Produit",
    date: "2026-12-02",
  },
];

describe("stageTimeStats", () => {
  it("calcule la durée moyenne par période et met en avant la période la plus longue", () => {
    const result = stageTimeStats(SAMPLE_ONBOARDINGS, "quarter", TODAY);
    const before = result.periods.find((p) => p.period === "before_arrival");
    const week1 = result.periods.find((p) => p.period === "week_1");

    expect(before?.averageDays).toBe(3);
    expect(week1?.averageDays).toBe(11);
    expect(week1?.slowest).toBe(true);
    expect(before?.slowest).toBe(false);
  });

  it("retourne null pour les périodes sans étape terminée", () => {
    const result = stageTimeStats([], "quarter", TODAY);
    expect(result.periods).toHaveLength(5);
    expect(result.periods.every((p) => p.averageDays === null && !p.slowest)).toBe(true);
  });
});

describe("satisfactionStats", () => {
  it("agrège la part de retours utiles par mois et par équipe", () => {
    const result = satisfactionStats(SAMPLE_FEEDBACKS, "quarter", TODAY);
    expect(result.totalCount).toBe(5);
    expect(result.overallRate).toBe(40);
    expect(result.byMonth).toHaveLength(2);
    expect(result.byTeam.map((t) => t.teamName)).toEqual(["Data", "Produit"]);
    expect(result.byTeam.find((t) => t.teamName === "Data")?.rate).toBe(50);
    expect(result.byTeam.find((t) => t.teamName === "Produit")?.rate).toBe(33);
  });

  it("filtre selon la période choisie (mois en cours)", () => {
    const result = satisfactionStats(SAMPLE_FEEDBACKS, "month", TODAY);
    expect(result.totalCount).toBe(3);
    expect(result.byMonth).toHaveLength(1);
  });
});

describe("problemMissionsStats", () => {
  it("regroupe par titre, trie par nombre de 'pas utile' et conserve des extraits anonymes", () => {
    const rows = problemMissionsStats(SAMPLE_FEEDBACKS, "quarter", TODAY);
    expect(rows).toHaveLength(2);
    expect(rows[0].title).toBe("Lire le guide sécurité");
    expect(rows[0].notUsefulCount).toBe(2);
    expect(rows[0].excerpts).toEqual([
      "Document trop long et daté.",
      "Pas à jour avec les nouveaux accès.",
    ]);
    expect(rows[1].title).toBe("Configurer le VPN");
    expect(rows[1].notUsefulCount).toBe(1);
  });
});

describe("referentLoadStats", () => {
  it("compte les missions par référent et trie par charge décroissante", () => {
    const rows = referentLoadStats(SAMPLE_REFERENTS, "quarter", TODAY);
    expect(rows).toEqual([
      { id: "p-sarah", name: "Sarah Benali", jobTitle: "IT", missionCount: 2 },
      { id: "p-claire", name: "Claire Petit", jobTitle: "Manager Produit", missionCount: 1 },
    ]);
  });

  it("filtre par période (mois en cours)", () => {
    const rows = referentLoadStats(SAMPLE_REFERENTS, "month", TODAY);
    expect(rows.find((r) => r.id === "p-sarah")?.missionCount).toBe(1);
  });
});

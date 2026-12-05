import { describe, expect, it, vi } from "vitest";

import {
  completeJourney,
  ensureFinalTips,
  FALLBACK_TIPS,
  journeyRecap,
  shouldCelebrate,
  tipsPrompt,
  type CompletionDeps,
  type TipsContext,
} from "./completion";

const NOW = new Date("2026-12-04T15:00:00Z");

describe("shouldCelebrate", () => {
  const done = { status: "done" as const };
  const todo = { status: "todo" as const };

  it("célèbre quand toutes les missions sont terminées et que la fête n'a pas eu lieu", () => {
    expect(shouldCelebrate({ missions: [done, done], celebratedAt: null })).toBe(true);
  });

  it("ne célèbre pas tant qu'il reste une mission", () => {
    expect(shouldCelebrate({ missions: [done, todo], celebratedAt: null })).toBe(false);
  });

  it("ne célèbre qu'une fois", () => {
    expect(shouldCelebrate({ missions: [done], celebratedAt: NOW })).toBe(false);
  });

  it("ne célèbre pas un parcours vide", () => {
    expect(shouldCelebrate({ missions: [], celebratedAt: null })).toBe(false);
  });
});

describe("journeyRecap", () => {
  it("compte les missions terminées, les jours de parcours et les retours donnés", () => {
    expect(
      journeyRecap({
        missions: [{ status: "done" }, { status: "done" }, { status: "done" }],
        arrivalDate: "2026-11-02",
        completedAt: new Date("2026-12-04T15:00:00Z"),
        feedbackCount: 1,
      }),
    ).toEqual([
      { value: "3", label: "missions terminées" },
      { value: "32", label: "jours de parcours" },
      { value: "1", label: "retour donné" },
    ]);
  });

  it("accorde au singulier et tait la durée sans date d'arrivée", () => {
    expect(
      journeyRecap({ missions: [{ status: "done" }], arrivalDate: null, completedAt: NOW, feedbackCount: 0 }),
    ).toEqual([
      { value: "1", label: "mission terminée" },
      { value: "0", label: "retour donné" },
    ]);
  });
});

describe("FALLBACK_TIPS", () => {
  it("propose trois conseils non vides", () => {
    expect(FALLBACK_TIPS).toHaveLength(3);
    for (const tip of FALLBACK_TIPS) {
      expect(tip.title.trim()).not.toBe("");
      expect(tip.body.trim()).not.toBe("");
    }
  });
});

const CONTEXT: TipsContext = {
  firstName: "Thomas",
  jobTitle: "Développeur back-end",
  teamName: "Produit",
  skills: ["Node.js", "PostgreSQL"],
  threeMonthGoals: "Livrer une API en production",
  missions: ["Configurer ton environnement", "Valider un composant avec le design system"],
  feedbackComments: ["La doc Notion était très claire."],
};

describe("tipsPrompt", () => {
  it("donne à l'IA le profil, les missions et les retours", () => {
    const prompt = tipsPrompt(CONTEXT);
    expect(prompt).toContain("Thomas");
    expect(prompt).toContain("Développeur back-end");
    expect(prompt).toContain("Node.js");
    expect(prompt).toContain("Livrer une API en production");
    expect(prompt).toContain("Valider un composant avec le design system");
    expect(prompt).toContain("La doc Notion était très claire.");
  });
});

function makeDeps(overrides: Partial<CompletionDeps> = {}): CompletionDeps {
  return {
    markCompleted: vi.fn().mockResolvedValue(true),
    notify: vi.fn().mockResolvedValue(undefined),
    saveTips: vi.fn().mockResolvedValue(undefined),
    generate: vi.fn().mockResolvedValue({ data: { tips: FALLBACK_TIPS }, source: "fallback" }),
    now: () => NOW,
    ...overrides,
  };
}

const THOMAS = {
  id: "onb-thomas",
  onboardeeName: "Thomas Girard",
  managerUserId: "user-claire",
};

describe("completeJourney", () => {
  it("termine le parcours et prévient le manager", async () => {
    const deps = makeDeps();

    await completeJourney(THOMAS, deps);

    expect(deps.markCompleted).toHaveBeenCalledWith("onb-thomas", NOW);
    expect(deps.notify).toHaveBeenCalledWith("user-claire", {
      kind: "journey_completed",
      title: "Thomas a terminé son parcours",
      body: "Thomas Girard a terminé toutes ses missions d'intégration.",
      href: "/manager/onboardes/onb-thomas",
    });
  });

  it("ne prévient pas deux fois si le parcours était déjà terminé", async () => {
    const deps = makeDeps({ markCompleted: vi.fn().mockResolvedValue(false) });

    await completeJourney(THOMAS, deps);

    expect(deps.notify).not.toHaveBeenCalled();
  });

  it("ne prévient personne sans manager", async () => {
    const deps = makeDeps();

    await completeJourney({ ...THOMAS, managerUserId: null }, deps);

    expect(deps.markCompleted).toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
  });
});

describe("ensureFinalTips", () => {
  const AI_TIPS = [
    { title: "Un", body: "Premier conseil." },
    { title: "Deux", body: "Deuxième conseil." },
    { title: "Trois", body: "Troisième conseil." },
  ];

  it("réutilise les conseils déjà enregistrés", async () => {
    const deps = makeDeps();

    const tips = await ensureFinalTips({ id: "onb-thomas", finalTips: AI_TIPS, context: CONTEXT }, deps);

    expect(tips).toEqual(AI_TIPS);
    expect(deps.generate).not.toHaveBeenCalled();
  });

  it("génère trois conseils avec un effort faible, les enregistre et prévoit le repli", async () => {
    const deps = makeDeps({ generate: vi.fn().mockResolvedValue({ data: { tips: AI_TIPS }, source: "ai" }) });

    const tips = await ensureFinalTips({ id: "onb-thomas", finalTips: null, context: CONTEXT }, deps);

    expect(tips).toEqual(AI_TIPS);
    expect(deps.saveTips).toHaveBeenCalledWith("onb-thomas", AI_TIPS);
    const params = vi.mocked(deps.generate).mock.calls[0][0];
    expect(params.effort).toBe("low");
    expect(params.content).toBe(tipsPrompt(CONTEXT));
    expect(params.fallback()).toEqual({ tips: FALLBACK_TIPS });
  });

  it("garde trois conseils au plus et complète avec le repli si l'IA en donne trop peu", async () => {
    const deps = makeDeps({
      generate: vi.fn().mockResolvedValue({ data: { tips: AI_TIPS.slice(0, 1) }, source: "ai" }),
    });

    const tips = await ensureFinalTips({ id: "onb-thomas", finalTips: [], context: CONTEXT }, deps);

    expect(tips).toEqual([AI_TIPS[0], FALLBACK_TIPS[1], FALLBACK_TIPS[2]]);
  });
});

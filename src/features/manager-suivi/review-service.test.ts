import { render } from "@react-email/components";
import { describe, expect, it, vi } from "vitest";

import {
  remindOnboardee,
  returnDeliverable,
  validateDeliverable,
  type ReviewDeps,
  type ReviewMission,
} from "./review-service";

const NOW = new Date("2026-12-04T10:00:00Z");

const CLAIRE = { id: "user-claire", name: "Claire Petit", role: "manager" as const };

const INES_DELIVERABLE: ReviewMission = {
  id: "mission-roadmap",
  title: "Atelier roadmap avec les Sales",
  status: "submitted",
  managerUserId: "user-claire",
  onboardeeUserId: "user-ines",
  onboardeeName: "Inès Lambert",
};

function makeDeps(mission: ReviewMission | null = INES_DELIVERABLE): ReviewDeps {
  return {
    findMission: vi.fn().mockResolvedValue(mission),
    updateMission: vi.fn().mockResolvedValue(undefined),
    notify: vi.fn().mockResolvedValue(undefined),
    now: () => NOW,
  };
}

function notifyCall(deps: ReviewDeps) {
  const [userId, input] = vi.mocked(deps.notify).mock.calls[0];
  return { userId, input };
}

describe("validateDeliverable", () => {
  it("passe la mission à « done », la date et prévient l'onboardé", async () => {
    const deps = makeDeps();

    const result = await validateDeliverable({ missionId: "mission-roadmap", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: true });
    expect(deps.updateMission).toHaveBeenCalledWith("mission-roadmap", {
      status: "done",
      validatedAt: NOW,
      completedAt: NOW,
    });
    const { userId, input } = notifyCall(deps);
    expect(userId).toBe("user-ines");
    expect(input).toMatchObject({
      kind: "deliverable_validated",
      title: "Livrable validé",
      body: "Claire Petit a validé « Atelier roadmap avec les Sales ».",
      href: "/missions/mission-roadmap",
    });
    expect(input.email).toBeUndefined();
  });

  it("refuse un livrable qui n'attend plus de validation", async () => {
    const deps = makeDeps({ ...INES_DELIVERABLE, status: "done" });

    const result = await validateDeliverable({ missionId: "mission-roadmap", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Ce livrable n'attend plus de validation." });
    expect(deps.updateMission).not.toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
  });

  it("refuse la mission d'un onboardé suivi par un autre manager", async () => {
    const deps = makeDeps({ ...INES_DELIVERABLE, managerUserId: "user-marc" });

    const result = await validateDeliverable({ missionId: "mission-roadmap", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Mission introuvable." });
    expect(deps.updateMission).not.toHaveBeenCalled();
  });

  it("laisse un admin valider pour n'importe quelle équipe", async () => {
    const deps = makeDeps({ ...INES_DELIVERABLE, managerUserId: "user-marc" });

    const result = await validateDeliverable({
      missionId: "mission-roadmap",
      actor: { id: "user-jeanne", name: "Jeanne Morel", role: "admin" },
      deps,
    });

    expect(result).toEqual({ ok: true });
  });

  it("répond « Mission introuvable » pour un identifiant inconnu", async () => {
    const deps = makeDeps(null);

    const result = await validateDeliverable({ missionId: "inconnue", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Mission introuvable." });
  });
});

describe("returnDeliverable", () => {
  it("passe la mission à « returned » avec le commentaire, notifie et envoie un e-mail", async () => {
    const deps = makeDeps();

    const result = await returnDeliverable({
      missionId: "mission-roadmap",
      comment: "  Ajoute les chiffres de novembre.  ",
      actor: CLAIRE,
      deps,
    });

    expect(result).toEqual({ ok: true });
    expect(deps.updateMission).toHaveBeenCalledWith("mission-roadmap", {
      status: "returned",
      managerComment: "Ajoute les chiffres de novembre.",
    });
    const { userId, input } = notifyCall(deps);
    expect(userId).toBe("user-ines");
    expect(input).toMatchObject({
      kind: "deliverable_returned",
      title: "Livrable à reprendre",
      body: "Ajoute les chiffres de novembre.",
      href: "/missions/mission-roadmap",
    });
    expect(input.email?.subject).toBe("Claire Petit te demande de reprendre « Atelier roadmap avec les Sales »");
    const html = await render(input.email!.react);
    expect(html).toContain("Ajoute les chiffres de novembre.");
  });

  it("exige un commentaire", async () => {
    const deps = makeDeps();

    const result = await returnDeliverable({ missionId: "mission-roadmap", comment: " ", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Explique ce qu'il faut reprendre." });
    expect(deps.findMission).not.toHaveBeenCalled();
    expect(deps.updateMission).not.toHaveBeenCalled();
  });

  it("refuse un livrable qui n'attend plus de validation", async () => {
    const deps = makeDeps({ ...INES_DELIVERABLE, status: "returned" });

    const result = await returnDeliverable({ missionId: "mission-roadmap", comment: "Encore", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Ce livrable n'attend plus de validation." });
  });
});

describe("remindOnboardee", () => {
  const AMINA_LATE: ReviewMission = {
    id: "mission-atelier",
    title: "Atelier roadmap avec les Sales",
    status: "todo",
    managerUserId: "user-claire",
    onboardeeUserId: "user-amina",
    onboardeeName: "Amina Diallo",
  };

  it("notifie l'onboardé et lui envoie un e-mail d'encouragement avec Bado", async () => {
    const deps = makeDeps(AMINA_LATE);

    const result = await remindOnboardee({ missionId: "mission-atelier", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: true });
    expect(deps.updateMission).not.toHaveBeenCalled();
    const { userId, input } = notifyCall(deps);
    expect(userId).toBe("user-amina");
    expect(input).toMatchObject({
      kind: "reminder",
      title: "Petit coup de pouce",
      href: "/missions/mission-atelier",
    });
    expect(input.email?.subject).toBe("Un coup de pouce pour « Atelier roadmap avec les Sales »");
    const html = await render(input.email!.react);
    expect(html).toContain("bado-encouragement.png");
    expect(html).toContain("Amina");
  });

  it("ne relance pas une mission terminée", async () => {
    const deps = makeDeps({ ...AMINA_LATE, status: "done" });

    const result = await remindOnboardee({ missionId: "mission-atelier", actor: CLAIRE, deps });

    expect(result).toEqual({ ok: false, error: "Cette mission est déjà terminée." });
    expect(deps.notify).not.toHaveBeenCalled();
  });
});

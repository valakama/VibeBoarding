import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Draft, DraftMission } from "@/features/brouillon/types";

const { requireRoleMock, loadMock, persistMock, notifyMock, revalidatePathMock } = vi.hoisted(() => ({
  requireRoleMock: vi.fn(),
  loadMock: vi.fn(),
  persistMock: vi.fn(),
  notifyMock: vi.fn(),
  revalidatePathMock: vi.fn(),
}));

vi.mock("@/lib/auth/session", () => ({ requireRole: requireRoleMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/features/brouillon/save-draft", () => ({ persistDraft: persistMock }));
vi.mock("./load", () => ({ loadJourneyForEdit: loadMock }));
vi.mock("./notify-changes", () => ({ notifyJourneyChanged: notifyMock }));

import { saveJourneyChanges } from "./actions";

function mission(id: string, patch: Partial<DraftMission> = {}): DraftMission {
  return {
    id,
    title: `Mission ${id}`,
    description: "",
    why: "",
    kind: "personal",
    objectiveId: null,
    validationType: "self",
    referentPersonId: null,
    dueDate: "2026-12-10",
    tagIds: [],
    sourceItemIds: [],
    prerequisiteIds: [],
    ...patch,
  };
}

function journey(): Draft {
  return {
    buddyPersonId: null,
    stages: [{ id: "s1", period: "week_1", title: "Semaine 1", objective: "", missions: [mission("done"), mission("todo")] }],
  };
}

function loaded(status = "active") {
  return {
    onboardee: { onboardingId: "onb-michel", name: "Michel Durand", jobTitle: null, arrivalDate: null },
    onboardeeUserId: "u-michel",
    status,
    draft: journey(),
    doneMissionIds: ["done"],
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  requireRoleMock.mockResolvedValue({ id: "u-claire", name: "Claire Petit", role: "manager" });
  loadMock.mockResolvedValue(loaded());
});

describe("saveJourneyChanges", () => {
  it("enregistre, prévient l'onboardé avec le résumé et les nouveaux référents", async () => {
    const submitted = journey();
    submitted.stages[0].missions.push(mission("new", { isNew: true, title: "Café d'équipe", referentPersonId: "p-laura" }));
    submitted.stages[0].missions[1] = mission("todo", { dueDate: "2026-12-14" });

    const result = await saveJourneyChanges("onb-michel", submitted);

    expect(result).toEqual({ ok: true, summary: "1 mission ajoutée, 1 échéance décalée au 14 déc." });
    expect(persistMock).toHaveBeenCalledWith("onb-michel", submitted, { activate: false });
    expect(notifyMock).toHaveBeenCalledWith({
      onboardeeUserId: "u-michel",
      onboardeeName: "Michel Durand",
      managerName: "Claire Petit",
      summary: "1 mission ajoutée, 1 échéance décalée au 14 déc.",
      referents: [{ personId: "p-laura", missions: [{ title: "Café d'équipe", periodLabel: "Semaine 1" }] }],
    });
    expect(revalidatePathMock).toHaveBeenCalledWith("/manager/onboardes/onb-michel");
  });

  it("ignore les modifications d'une mission terminée", async () => {
    const submitted = journey();
    submitted.stages[0].missions[0] = mission("done", { title: "Modifiée en douce" });

    expect(await saveJourneyChanges("onb-michel", submitted)).toEqual({
      ok: false,
      error: "Aucun changement à enregistrer.",
    });
    expect(persistMock).not.toHaveBeenCalled();
  });

  it("refuse la suppression d'une mission terminée", async () => {
    const submitted = journey();
    submitted.stages[0].missions = [mission("todo")];

    expect(await saveJourneyChanges("onb-michel", submitted)).toEqual({
      ok: false,
      error: "Les missions terminées ne sont pas modifiables.",
    });
    expect(persistMock).not.toHaveBeenCalled();
  });

  it("refuse un parcours hors de portée ou qui n'est pas en cours", async () => {
    loadMock.mockResolvedValueOnce(null);
    expect(await saveJourneyChanges("onb-x", journey())).toEqual({ ok: false, error: "Tu n'as pas accès à ce parcours." });

    loadMock.mockResolvedValueOnce(loaded("draft_ready"));
    expect(await saveJourneyChanges("onb-michel", journey())).toEqual({ ok: false, error: "Ce parcours n'est pas en cours." });
    expect(persistMock).not.toHaveBeenCalled();
  });
});

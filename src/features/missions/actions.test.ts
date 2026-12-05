import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireRoleMock,
  findMissionMock,
  updateSetMock,
  insertValuesMock,
  onConflictMock,
  notifyMock,
  revalidatePathMock,
} = vi.hoisted(() => {
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const updateSet = vi.fn(() => ({ where: updateWhere }));
  const onConflict = vi.fn().mockResolvedValue(undefined);
  const insertValues = vi.fn(() => ({ onConflictDoUpdate: onConflict }));
  return {
    requireRoleMock: vi.fn(),
    findMissionMock: vi.fn(),
    updateSetMock: updateSet,
    insertValuesMock: insertValues,
    onConflictMock: onConflict,
    notifyMock: vi.fn(),
    revalidatePathMock: vi.fn(),
  };
});

vi.mock("@/lib/auth/session", () => ({ requireRole: requireRoleMock }));
vi.mock("@/lib/notify", () => ({ notify: notifyMock }));
vi.mock("next/cache", () => ({ revalidatePath: revalidatePathMock }));
vi.mock("@/db", () => ({
  db: {
    query: { mission: { findFirst: findMissionMock } },
    update: vi.fn(() => ({ set: updateSetMock })),
    insert: vi.fn(() => ({ values: insertValuesMock })),
  },
}));

import {
  saveMissionFeedbackAction,
  submitDeliverableAction,
  toggleMissionCompletionAction,
} from "./actions";

beforeEach(() => {
  vi.clearAllMocks();
  requireRoleMock.mockResolvedValue({
    id: "u-michel",
    name: "Michel Durand",
    email: "michel.durand@nebula.example",
    role: "onboardee",
    teamId: "t-prod",
    personId: "p-michel",
  });
});

describe("toggleMissionCompletionAction", () => {
  it("termine une mission self et revalide les pages", async () => {
    findMissionMock.mockResolvedValue({
      id: "m1",
      title: "Lire la charte",
      status: "todo",
      validationType: "self",
      onboardingId: "onb-1",
      onboarding: { onboardeeUserId: "u-michel", managerUserId: "u-claire" },
    });

    const res = await toggleMissionCompletionAction("m1");

    expect(res).toEqual({ ok: true, completed: true });
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({ status: "done", completedAt: expect.any(Date) }),
    );
    expect(revalidatePathMock).toHaveBeenCalledWith("/missions/m1");
    expect(revalidatePathMock).toHaveBeenCalledWith("/parcours");
  });

  it("refuse de cocher une mission validée par le manager", async () => {
    findMissionMock.mockResolvedValue({
      id: "m5",
      title: "Good first issue",
      status: "todo",
      validationType: "manager",
      onboardingId: "onb-1",
      onboarding: { onboardeeUserId: "u-michel", managerUserId: "u-claire" },
    });

    await expect(toggleMissionCompletionAction("m5")).rejects.toThrow(/manager/i);
  });
});

describe("submitDeliverableAction", () => {
  it("refuse une URL invalide sans toucher à la base", async () => {
    const res = await submitDeliverableAction({
      missionId: "m5",
      url: "invalide",
      note: "coucou",
    });

    expect(res).toEqual({
      ok: false,
      error: "Le lien doit commencer par http:// ou https://.",
    });
    expect(updateSetMock).not.toHaveBeenCalled();
    expect(notifyMock).not.toHaveBeenCalled();
  });

  it("passe la mission à submitted et notifie le manager", async () => {
    findMissionMock.mockResolvedValue({
      id: "m5",
      title: "Corriger un premier ticket",
      status: "todo",
      validationType: "manager",
      onboardingId: "onb-1",
      onboarding: { onboardeeUserId: "u-michel", managerUserId: "u-claire" },
    });

    const res = await submitDeliverableAction({
      missionId: "m5",
      url: "https://github.com/nebula/app/pull/42",
      note: "PR prête pour relecture",
    });

    expect(res).toEqual({ ok: true });
    expect(updateSetMock).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "submitted",
        deliverableUrl: "https://github.com/nebula/app/pull/42",
        deliverableNote: "PR prête pour relecture",
        submittedAt: expect.any(Date),
      }),
    );
    expect(notifyMock).toHaveBeenCalledWith(
      "u-claire",
      expect.objectContaining({
        kind: "deliverable_submitted",
        title: expect.stringContaining("Corriger un premier ticket"),
        href: "/manager",
      }),
    );
  });
});

describe("saveMissionFeedbackAction", () => {
  it("enregistre ou met à jour le retour mission_feedback", async () => {
    findMissionMock.mockResolvedValue({
      id: "m1",
      title: "Lire la charte",
      status: "done",
      validationType: "self",
      onboardingId: "onb-1",
      onboarding: { onboardeeUserId: "u-michel", managerUserId: "u-claire" },
    });

    const res = await saveMissionFeedbackAction({
      missionId: "m1",
      useful: false,
      comment: "Trop théorique",
    });

    expect(res).toEqual({ ok: true });
    expect(insertValuesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        missionId: "m1",
        onboardingId: "onb-1",
        useful: false,
        comment: "Trop théorique",
      }),
    );
    expect(onConflictMock).toHaveBeenCalled();
  });
});

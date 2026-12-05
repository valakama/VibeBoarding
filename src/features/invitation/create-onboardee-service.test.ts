import { describe, expect, it, vi } from "vitest";

import { createOnboardeeCore, type InvitationDeps } from "./create-onboardee-service";

function makeDeps(overrides: Partial<InvitationDeps> = {}): InvitationDeps {
  return {
    findUserByEmail: vi.fn().mockResolvedValue(null),
    findTeamName: vi.fn().mockResolvedValue("Produit"),
    findManagerJobTitle: vi.fn().mockResolvedValue("Responsable Produit"),
    createRecords: vi.fn().mockResolvedValue({
      userId: "user-new",
      personId: "person-new",
      onboardingId: "onb-new",
    }),
    sendInvitationEmail: vi.fn().mockResolvedValue({ id: "mail-1", status: "logged" }),
    ...overrides,
  };
}

const MANAGER_ACTOR = {
  id: "mgr-claire",
  name: "Claire Petit",
  email: "claire.petit@nebula.example",
  role: "manager" as const,
  teamId: "team-produit",
  personId: "person-claire",
};

const VALID_INPUT = {
  firstName: "Camille",
  lastName: "Laurent",
  email: "camille.laurent@nebula.example",
  jobTitle: "Développeuse full-stack",
  arrivalDate: "2026-12-08",
  sendInvitation: true,
  cv: {
    fileName: "camille.pdf",
    mimeType: "application/pdf",
    data: Buffer.from("%PDF-1.4"),
  },
};

describe("createOnboardeeCore", () => {
  it("crée user, person, onboarding et CV, puis envoie l'e-mail d'invitation", async () => {
    const deps = makeDeps();
    const res = await createOnboardeeCore(VALID_INPUT, MANAGER_ACTOR, deps);

    expect(res).toEqual({
      ok: true,
      userId: "user-new",
      onboardingId: "onb-new",
      invitationSent: true,
    });
    expect(deps.createRecords).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "camille.laurent@nebula.example",
        fullName: "Camille Laurent",
        managerUserId: "mgr-claire",
        teamId: "team-produit",
        managerPersonId: "person-claire",
      }),
    );
    expect(deps.sendInvitationEmail).toHaveBeenCalledTimes(1);
  });

  it("refuse un e-mail déjà utilisé sans rien créer ni envoyer", async () => {
    const deps = makeDeps({
      findUserByEmail: vi.fn().mockResolvedValue({ id: "existing-user" }),
    });
    const res = await createOnboardeeCore(VALID_INPUT, MANAGER_ACTOR, deps);

    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toMatch(/existe déjà/i);
    }
    expect(deps.createRecords).not.toHaveBeenCalled();
    expect(deps.sendInvitationEmail).not.toHaveBeenCalled();
  });

  it("n'envoie pas d'e-mail si sendInvitation est false", async () => {
    const deps = makeDeps();
    const res = await createOnboardeeCore(
      { ...VALID_INPUT, sendInvitation: false },
      MANAGER_ACTOR,
      deps,
    );

    expect(res).toEqual({
      ok: true,
      userId: "user-new",
      onboardingId: "onb-new",
      invitationSent: false,
    });
    expect(deps.sendInvitationEmail).not.toHaveBeenCalled();
  });

  it("impose l'équipe et le manager connecté quand l'acteur est manager", async () => {
    const deps = makeDeps();
    await createOnboardeeCore(
      { ...VALID_INPUT, teamId: "autre-team", managerUserId: "autre-mgr" },
      MANAGER_ACTOR,
      deps,
    );

    expect(deps.createRecords).toHaveBeenCalledWith(
      expect.objectContaining({
        teamId: "team-produit",
        managerUserId: "mgr-claire",
      }),
    );
  });
});

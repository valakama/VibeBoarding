import { describe, expect, it } from "vitest";

import { getCurrentUser, requireRole, requireUser } from "./session";

// Vérifie l'implémentation provisoire du contrat de session (remplacée par #10).
describe("session (provisoire)", () => {
  it("renvoie l'onboardé par défaut", async () => {
    expect((await requireUser()).role).toBe("onboardee");
    expect((await getCurrentUser())?.name).toBe("Michel Durand");
  });

  it("renvoie le persona du rôle demandé", async () => {
    expect((await requireRole("manager")).name).toBe("Claire Petit");
    expect((await requireRole("admin")).name).toBe("Jeanne Morel");
    expect((await requireRole("onboardee")).name).toBe("Michel Durand");
  });
});

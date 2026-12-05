// Contrat de session : redirections de requireUser et requireRole.
// Better Auth, la base et next/navigation sont simulés : seule la logique d'accès est testée.
import { beforeEach, describe, expect, it, vi } from "vitest";

const getSession = vi.fn();
const findOnboarding = vi.fn();

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw new Error(`REDIRECT ${path}`);
  },
}));
vi.mock("./auth", () => ({ auth: { api: { getSession: () => getSession() } } }));
vi.mock("@/db", () => ({
  db: { query: { onboarding: { findFirst: () => findOnboarding() } } },
}));

const { getCurrentUser, requireRole, requireUser } = await import("./session");

const sessionOf = (role: string) => ({
  user: { id: `id-${role}`, name: "Test", email: "test@nebula.example", role, teamId: "t1", personId: null },
});

describe("session", () => {
  beforeEach(() => {
    getSession.mockReset();
    findOnboarding.mockReset();
  });

  it("renvoie l'utilisateur connecté avec son rôle", async () => {
    getSession.mockResolvedValue(sessionOf("manager"));
    await expect(getCurrentUser()).resolves.toEqual({
      id: "id-manager",
      name: "Test",
      email: "test@nebula.example",
      role: "manager",
      teamId: "t1",
      personId: null,
    });
  });

  it("renvoie null sans session", async () => {
    getSession.mockResolvedValue(null);
    await expect(getCurrentUser()).resolves.toBeNull();
  });

  it("requireUser redirige vers /connexion sans session", async () => {
    getSession.mockResolvedValue(null);
    await expect(requireUser()).rejects.toThrow("REDIRECT /connexion");
  });

  it("requireRole laisse passer le bon rôle", async () => {
    getSession.mockResolvedValue(sessionOf("manager"));
    await expect(requireRole("manager", "admin")).resolves.toMatchObject({ role: "manager" });
  });

  it("requireRole renvoie un onboardé actif vers son accueil", async () => {
    getSession.mockResolvedValue(sessionOf("onboardee"));
    findOnboarding.mockResolvedValue({ status: "active" });
    await expect(requireRole("manager")).rejects.toThrow("REDIRECT /accueil");
  });

  it("requireRole renvoie un manager vers /manager depuis une page admin", async () => {
    getSession.mockResolvedValue(sessionOf("manager"));
    await expect(requireRole("admin")).rejects.toThrow("REDIRECT /manager");
  });

  it("requireRole renvoie vers /connexion sans session", async () => {
    getSession.mockResolvedValue(null);
    await expect(requireRole("onboardee")).rejects.toThrow("REDIRECT /connexion");
  });
});

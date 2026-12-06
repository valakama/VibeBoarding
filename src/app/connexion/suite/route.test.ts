// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCurrentUser, homePathForUser } = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  homePathForUser: vi.fn(),
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => {}),
}));
vi.mock("@/lib/auth/session", () => ({ getCurrentUser, homePathForUser, SIGN_IN_PATH: "/connexion" }));

import { GET } from "./route";

describe("route /connexion/suite (retour de Google)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("envoie l'utilisateur connecté sur sa page d'arrivée, par un chemin relatif", async () => {
    const user = { id: "u1", role: "manager" };
    getCurrentUser.mockResolvedValue(user);
    homePathForUser.mockResolvedValue("/manager");

    const response = await GET();

    expect(homePathForUser).toHaveBeenCalledWith(user);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/manager");
  });

  it("sans session, renvoie vers /connexion", async () => {
    getCurrentUser.mockResolvedValue(null);

    const response = await GET();

    expect(response.headers.get("location")).toBe("/connexion");
    expect(homePathForUser).not.toHaveBeenCalled();
  });
});

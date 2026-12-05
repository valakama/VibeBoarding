// @vitest-environment node
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { isDemoMode, signInAsDemoUser } = vi.hoisted(() => ({
  isDemoMode: vi.fn(),
  signInAsDemoUser: vi.fn(),
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => {}),
}));
vi.mock("@/lib/auth/demo-mode", () => ({ isDemoMode }));
vi.mock("@/lib/auth/demo-login", () => ({ signInAsDemoUser }));

import { GET } from "./route";

// En image Docker, request.url porte l'hôte d'écoute, jamais l'hôte public (#101).
const request = (query: string) => new NextRequest(`http://0.0.0.0:3000/demo/login/session${query}`);

describe("route /demo/login/session", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isDemoMode.mockReturnValue(true);
  });

  it("répond 404 hors mode démo", async () => {
    isDemoMode.mockReturnValue(false);

    const response = await GET(request("?as=michel.durand%40nebula.example"));

    expect(response.status).toBe(404);
    expect(signInAsDemoUser).not.toHaveBeenCalled();
  });

  it("sans compte choisi, renvoie vers /demo/login par un chemin relatif", async () => {
    const response = await GET(request(""));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/demo/login");
  });

  it("compte inconnu : renvoie vers /demo/login en signalant l'e-mail", async () => {
    signInAsDemoUser.mockResolvedValue(null);

    const response = await GET(request("?as=inconnu%40x.y"));

    expect(response.headers.get("location")).toBe("/demo/login?inconnu=inconnu%40x.y");
  });

  it("compte connu : pose les cookies et renvoie vers sa page d'arrivée par un chemin relatif", async () => {
    const cookie = "better-auth.session_token=abc; Path=/; HttpOnly; SameSite=Lax";
    signInAsDemoUser.mockResolvedValue({ setCookies: [cookie], homePath: "/accueil" });
    const req = request("?as=michel.durand%40nebula.example");

    const response = await GET(req);

    expect(signInAsDemoUser).toHaveBeenCalledWith("michel.durand@nebula.example", req.headers);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/accueil");
    expect(response.headers.getSetCookie()).toEqual([cookie]);
  });
});

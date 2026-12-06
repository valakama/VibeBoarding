// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { isDemoMode, resetDemo } = vi.hoisted(() => ({
  isDemoMode: vi.fn(),
  resetDemo: vi.fn(),
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn(async () => {}),
}));
vi.mock("@/lib/auth/demo-mode", () => ({ isDemoMode }));
vi.mock("@/lib/demo/reset-demo", () => ({ resetDemo }));
vi.mock("@/db", () => ({ db: {} }));

import * as route from "./route";

describe("route POST /demo/reset", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    isDemoMode.mockReturnValue(true);
    resetDemo.mockResolvedValue({});
  });

  it("répond 404 hors mode démo, sans rien vider", async () => {
    isDemoMode.mockReturnValue(false);

    const response = await route.POST();

    expect(response.status).toBe(404);
    expect(resetDemo).not.toHaveBeenCalled();
  });

  it("en mode démo, vide la base puis renvoie vers /demo/login par un chemin relatif", async () => {
    const response = await route.POST();

    expect(resetDemo).toHaveBeenCalledOnce();
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/demo/login?reinitialise=1");
  });

  it("signale l'échec si la remise à zéro lève une erreur", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    resetDemo.mockRejectedValue(new Error("base injoignable"));

    const response = await route.POST();

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/demo/login?reinitialise=echec");
  });

  it("n'accepte pas GET : un aperçu de lien ou une prélecture ne vide rien", () => {
    expect("GET" in route).toBe(false);
  });
});

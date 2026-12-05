// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

const signOut = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/auth", () => ({ auth: { api: { signOut } } }));

import * as route from "./route";

describe("route /deconnexion", () => {
  it("la déconnexion n'accepte pas GET", () => {
    expect(route).not.toHaveProperty("GET");
    expect(route.POST).toBeTypeOf("function");
  });

  it("POST ferme la session et renvoie vers /connexion en 303", async () => {
    const cleared = "better-auth.session_token=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax";
    signOut.mockResolvedValue(new Response(null, { headers: { "set-cookie": cleared } }));
    const request = new NextRequest("http://localhost:3000/deconnexion", { method: "POST" });

    const response = await route.POST(request);

    expect(signOut).toHaveBeenCalledWith({ headers: request.headers, asResponse: true });
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toMatch(/\/connexion$/);
    expect(response.headers.getSetCookie()).toEqual([cleared]);
  });
});

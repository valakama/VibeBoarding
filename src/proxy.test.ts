// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

import { demoAccessCookieValue } from "@/lib/auth/demo-mode";

import { proxy } from "./proxy";

const DEMO_LOGIN_AS = "http://localhost/demo/login?as=jeanne.morel@nebula.example";

describe("proxy : accès à la démo", () => {
  it("clé configurée, /demo/login?as=… sans clé → 404 sans réécriture", () => {
    vi.stubEnv("DEMO_ACCESS_KEY", "k");

    const response = proxy(new NextRequest(DEMO_LOGIN_AS));

    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(response.headers.get("set-cookie")).toBeNull();
  });

  it("?cle= correcte → 307 vers l'URL sans cle + Set-Cookie vb_demo_access httpOnly", () => {
    vi.stubEnv("DEMO_ACCESS_KEY", "k");

    const response = proxy(new NextRequest(`${DEMO_LOGIN_AS}&cle=k`));

    expect(response.status).toBe(307);
    const location = new URL(response.headers.get("location") ?? "");
    expect(location.pathname).toBe("/demo/login");
    expect(location.searchParams.get("as")).toBe("jeanne.morel@nebula.example");
    expect(location.searchParams.has("cle")).toBe(false);

    const cookie = response.cookies.get("vb_demo_access");
    expect(cookie?.value).toBe(demoAccessCookieValue("k"));
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("lax");
    expect(cookie?.path).toBe("/");
    expect(cookie?.maxAge).toBe(12 * 60 * 60);
  });

  it("?cle= fausse → 404 sans cookie", () => {
    vi.stubEnv("DEMO_ACCESS_KEY", "k");

    const response = proxy(new NextRequest("http://localhost/demo/login?cle=x"));

    expect(response.status).toBe(404);
    expect(response.cookies.get("vb_demo_access")).toBeUndefined();
  });
});

// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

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
});

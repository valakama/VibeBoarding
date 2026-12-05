// @vitest-environment node
import { describe, expect, it } from "vitest";

import { relativeRedirect } from "./relative-redirect";

describe("relativeRedirect", () => {
  it("renvoie un en-tête location relatif, en 307 par défaut", () => {
    const response = relativeRedirect("/accueil");

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/accueil");
  });

  it("transmet le statut demandé", () => {
    expect(relativeRedirect("/connexion", 303).status).toBe(303);
  });

  it("conserve la query string telle quelle", () => {
    const path = "/demo/login?inconnu=inconnu%40x.y";

    expect(relativeRedirect(path).headers.get("location")).toBe(path);
  });

  it.each(["https://evil.example/", "//evil.example", "accueil", "/\\evil.example"])(
    "refuse un chemin non interne : %s",
    (path) => {
      expect(() => relativeRedirect(path)).toThrow();
    },
  );
});

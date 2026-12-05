import { describe, expect, it } from "vitest";

import { homePathFor, isPublicPath } from "./routing";

describe("homePathFor : page d'arrivée selon le rôle et l'état", () => {
  it("envoie l'admin sur /admin", () => {
    expect(homePathFor({ role: "admin" })).toBe("/admin");
  });

  it("envoie le manager sur /manager", () => {
    expect(homePathFor({ role: "manager" })).toBe("/manager");
  });

  it.each([
    ["invited", "/profil"],
    ["profile_validated", "/en-attente"],
    ["generating", "/en-attente"],
    ["draft_ready", "/en-attente"],
    ["active", "/accueil"],
    ["completed", "/accueil"],
  ] as const)("envoie l'onboardé à l'état %s sur %s", (onboardingStatus, path) => {
    expect(homePathFor({ role: "onboardee", onboardingStatus })).toBe(path);
  });

  it("envoie un onboardé sans parcours sur son profil", () => {
    expect(homePathFor({ role: "onboardee", onboardingStatus: null })).toBe("/profil");
  });
});

describe("isPublicPath : routes accessibles sans session", () => {
  it.each([
    "/",
    "/confidentialite",
    "/mentions-legales",
    "/health",
    "/connexion",
    "/demo/login",
    "/demo/login/session",
    "/api/auth/get-session",
    "/api/cron/reminders",
  ])("laisse passer %s", (path) => {
    expect(isPublicPath(path)).toBe(true);
  });

  it.each(["/accueil", "/manager", "/admin/config", "/connexions", "/healthcheck", "/api/missions"])(
    "protège %s",
    (path) => {
      expect(isPublicPath(path)).toBe(false);
    },
  );
});

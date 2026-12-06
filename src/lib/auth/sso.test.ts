import { describe, expect, it } from "vitest";

import { accountLinking, googleCredentials, socialProviders, ssoErrorMessage } from "./sso";

describe("googleCredentials : Google n'est actif qu'avec ses deux clés", () => {
  it("renvoie l'identifiant et le secret quand les deux sont définis", () => {
    expect(googleCredentials({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" })).toEqual({
      clientId: "id",
      clientSecret: "secret",
    });
  });

  it.each([
    [{}],
    [{ GOOGLE_CLIENT_ID: "id" }],
    [{ GOOGLE_CLIENT_SECRET: "secret" }],
    [{ GOOGLE_CLIENT_ID: "", GOOGLE_CLIENT_SECRET: "" }],
    [{ GOOGLE_CLIENT_ID: "  ", GOOGLE_CLIENT_SECRET: "secret" }],
  ])("renvoie null sans clé complète (%o)", (env) => {
    expect(googleCredentials(env)).toBeNull();
  });
});

describe("ssoErrorMessage : message affiché sur /connexion après un refus", () => {
  it("adresse Google inconnue : rappelle qu'il n'y a pas d'inscription libre", () => {
    expect(ssoErrorMessage("signup_disabled")).toMatch(/Pas d'inscription libre/);
    expect(ssoErrorMessage("signup_disabled")).toMatch(/ton manager ou par la direction/);
  });

  it.each(["account_not_linked", "unable_to_link_account", "email_not_verified"])(
    "%s : l'adresse Google n'a pas pu être rattachée au compte",
    (code) => {
      expect(ssoErrorMessage(code)).toMatch(/rattacher/);
    },
  );

  it("autre erreur (annulation chez Google…) : message générique", () => {
    expect(ssoErrorMessage("access_denied")).toMatch(/La connexion avec Google a échoué/);
  });

  it.each([undefined, ""])("sans erreur (%o) : rien à afficher", (code) => {
    expect(ssoErrorMessage(code)).toBeNull();
  });
});

describe("socialProviders : fournisseur Google de Better Auth", () => {
  it("sans clés, aucun fournisseur", () => {
    expect(socialProviders({})).toEqual({});
  });

  it("avec clés, Google sans inscription libre", () => {
    expect(socialProviders({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" })).toEqual({
      google: { clientId: "id", clientSecret: "secret", disableSignUp: true },
    });
  });
});

describe("accountLinking : rattachement au compte pré-créé de même e-mail", () => {
  it("accepte un compte local dont l'e-mail n'a pas été vérifié (créé par un manager)", () => {
    expect(accountLinking.requireLocalEmailVerified).toBe(false);
  });

  it("ne fait pas confiance à Google sans e-mail vérifié par Google", () => {
    expect(accountLinking).not.toHaveProperty("trustedProviders");
    expect(accountLinking.enabled).not.toBe(false);
  });
});

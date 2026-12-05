// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { resendFromEnv, senderFromEnv } from "./resend-mailer";

describe("resendFromEnv", () => {
  it("renvoie null sans RESEND_API_KEY : l'e-mail est seulement enregistré", () => {
    vi.stubEnv("RESEND_API_KEY", "");

    expect(resendFromEnv()).toBeNull();
  });

  it("renvoie un client Resend quand la clé est définie, réutilisé pour la même clé", () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_1");

    const mailer = resendFromEnv();

    expect(mailer?.emails.send).toBeTypeOf("function");
    expect(resendFromEnv()).toBe(mailer);
  });

  it("recrée le client quand la clé change", () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_1");
    const first = resendFromEnv();
    vi.stubEnv("RESEND_API_KEY", "re_test_2");

    expect(resendFromEnv()).not.toBe(first);
  });
});

describe("senderFromEnv", () => {
  it("utilise EMAIL_FROM quand elle est définie", () => {
    vi.stubEnv("EMAIL_FROM", "Test <test@nebula.example>");

    expect(senderFromEnv()).toBe("Test <test@nebula.example>");
  });

  it("utilise l'expéditeur du domaine vérifié par défaut", () => {
    vi.stubEnv("EMAIL_FROM", "");

    expect(senderFromEnv()).toBe("Nébula <bado@nebula.arnaud-fievet.fr>");
  });
});

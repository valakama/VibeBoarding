import { describe, expect, it } from "vitest";

import { emailStatus } from "./email-status";

describe("emailStatus", () => {
  it("affiche un e-mail envoyé", () => {
    expect(emailStatus({ status: "sent", to: "camille@gmail.com" })).toEqual({ pill: "done", label: "Envoyé" });
  });

  it("affiche un échec d'envoi", () => {
    expect(emailStatus({ status: "failed", to: "camille@gmail.com" })).toEqual({ pill: "late", label: "Échec" });
  });

  it("affiche un e-mail seulement journalisé (pas de clé Resend)", () => {
    expect(emailStatus({ status: "logged", to: "camille@gmail.com" })).toEqual({
      pill: "todo",
      label: "Journalisé",
    });
  });

  it("explique qu'un e-mail vers un domaine réservé n'est jamais envoyé", () => {
    expect(emailStatus({ status: "logged", to: "michel.durand@nebula.example" })).toEqual({
      pill: "pending",
      label: "Non envoyé (domaine réservé)",
    });
  });
});

import { describe, expect, it } from "vitest";

import {
  buildInvitationLink,
  formatArrivalDateFr,
  MAX_CV_BYTES,
  validateOnboardeeInput,
} from "./validation";

const BASE_INPUT = {
  firstName: "Camille",
  lastName: "Laurent",
  email: "Camille.Laurent@nebula.example",
  jobTitle: "Développeuse full-stack",
  arrivalDate: "2026-12-08",
  sendInvitation: true,
};

describe("validateOnboardeeInput", () => {
  it("normalise les champs valides et l'e-mail en minuscules", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      firstName: "  Camille ",
      lastName: " Laurent ",
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.data.firstName).toBe("Camille");
      expect(result.data.lastName).toBe("Laurent");
      expect(result.data.email).toBe("camille.laurent@nebula.example");
    }
  });

  it("refuse un prénom ou un nom manquant", () => {
    expect(validateOnboardeeInput({ ...BASE_INPUT, firstName: "   " }).ok).toBe(false);
    expect(validateOnboardeeInput({ ...BASE_INPUT, lastName: "" }).ok).toBe(false);
  });

  it("refuse un e-mail invalide", () => {
    const result = validateOnboardeeInput({ ...BASE_INPUT, email: "pas-un-email" });
    expect(result.ok).toBe(false);
  });

  it("refuse un CV qui n'est pas un PDF", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      cv: { fileName: "cv.docx", mimeType: "application/msword", data: Buffer.from("abc") },
    });
    expect(result.ok).toBe(false);
  });

  it("refuse un cv.pdf dont le contenu n'est pas un PDF", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      cv: {
        fileName: "cv.pdf",
        mimeType: "application/pdf",
        data: Buffer.from("<html><script>alert(1)</script>"),
      },
    });
    expect(result).toEqual({ ok: false, error: "Le CV doit être un fichier PDF." });
  });

  it("accepte un PDF au type MIME menteur et l'enregistre en application/pdf", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      cv: {
        fileName: "cv.pdf",
        mimeType: "text/html",
        data: Buffer.from("%PDF-1.7\n%âãÏÓ"),
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.data.cv?.mimeType).toBe("application/pdf");
  });

  it("refuse un CV dépassant 5 Mo", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      cv: {
        fileName: "cv.pdf",
        mimeType: "application/pdf",
        data: Buffer.alloc(MAX_CV_BYTES + 1),
      },
    });
    expect(result).toEqual({ ok: false, error: "Le CV ne doit pas dépasser 5 Mo." });
  });

  it("accepte un CV PDF de moins de 5 Mo", () => {
    const result = validateOnboardeeInput({
      ...BASE_INPUT,
      cv: {
        fileName: "cv-camille.pdf",
        mimeType: "application/pdf",
        data: Buffer.from("%PDF-1.4"),
      },
    });
    expect(result.ok).toBe(true);
  });
});

describe("buildInvitationLink & formatArrivalDateFr", () => {
  it("construit le lien /connexion?invite=<id> sans double slash", () => {
    expect(buildInvitationLink("onb-42", "https://app.nebula.example/")).toBe(
      "https://app.nebula.example/connexion?invite=onb-42",
    );
  });

  it("formate la date d'arrivée en français", () => {
    expect(formatArrivalDateFr("2026-12-01")).toMatch(/1.*décembre/i);
  });
});

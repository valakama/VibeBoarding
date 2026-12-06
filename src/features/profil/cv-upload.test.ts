import { describe, expect, it } from "vitest";

import { MAX_CV_BYTES } from "@/lib/files/pdf";

import { checkCvUpload } from "./cv-upload";

const bytes = (text: string) => new TextEncoder().encode(text);
const VALID_PDF = bytes("%PDF-1.7\ncontent");
const FAKE_PDF = bytes("ceci n'est pas un pdf");

describe("checkCvUpload", () => {
  it("refuse un fichier vide", () => {
    expect(checkCvUpload({ size: 0, type: "application/pdf", data: new Uint8Array() })).toBe(
      "Choisis un fichier PDF.",
    );
  });

  it("refuse un type déclaré non PDF", () => {
    expect(checkCvUpload({ size: VALID_PDF.byteLength, type: "image/png", data: VALID_PDF })).toBe(
      "Le CV doit être un PDF.",
    );
  });

  it("accepte un type vide lorsque la signature PDF est valide", () => {
    expect(checkCvUpload({ size: VALID_PDF.byteLength, type: "", data: VALID_PDF })).toBeNull();
  });

  it("refuse un type PDF ou vide sans signature PDF", () => {
    expect(
      checkCvUpload({ size: FAKE_PDF.byteLength, type: "application/pdf", data: FAKE_PDF }),
    ).toBe("Le CV doit être un PDF.");
    expect(checkCvUpload({ size: FAKE_PDF.byteLength, type: "", data: FAKE_PDF })).toBe(
      "Le CV doit être un PDF.",
    );
  });

  it("refuse un fichier dépassant 5 Mo", () => {
    expect(
      checkCvUpload({ size: MAX_CV_BYTES + 1, type: "application/pdf", data: VALID_PDF }),
    ).toBe("Le CV ne doit pas dépasser 5 Mo.");
  });

  it("accepte un vrai PDF dans la limite de taille", () => {
    expect(
      checkCvUpload({ size: MAX_CV_BYTES, type: "application/pdf", data: VALID_PDF }),
    ).toBeNull();
  });
});

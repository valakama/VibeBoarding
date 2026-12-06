import { describe, expect, it } from "vitest";

import { hasPdfSignature, MAX_CV_BYTES } from "./pdf";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("hasPdfSignature", () => {
  it("accepte un buffer commençant par %PDF-", () => {
    expect(hasPdfSignature(bytes("%PDF-1.7\n..."))).toBe(true);
    expect(hasPdfSignature(Buffer.from("%PDF-1.4\n"))).toBe(true);
  });

  it("refuse un buffer sans signature PDF", () => {
    expect(hasPdfSignature(bytes("<html>not a pdf</html>"))).toBe(false);
    expect(hasPdfSignature(bytes("PK\x03\x04zip"))).toBe(false);
  });

  it("refuse un buffer vide", () => {
    expect(hasPdfSignature(new Uint8Array())).toBe(false);
  });

  it("refuse un buffer plus court que %PDF-", () => {
    expect(hasPdfSignature(bytes("%PDF"))).toBe(false);
    expect(hasPdfSignature(bytes("%"))).toBe(false);
  });

  it("expose la taille maximale de 5 Mo", () => {
    expect(MAX_CV_BYTES).toBe(5 * 1024 * 1024);
  });
});

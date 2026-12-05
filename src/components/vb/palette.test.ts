import { afterEach, describe, expect, it } from "vitest";

import {
  DEFAULT_PALETTE,
  PALETTE_COOKIE,
  PALETTE_SCRIPT,
  paletteCookie,
  parsePalette,
  readPaletteCookie,
  setPalette,
} from "./palette";

function clearCookie() {
  document.cookie = `${PALETTE_COOKIE}=; path=/; max-age=0`;
}

describe("parsePalette", () => {
  it("accepte les trois préréglages", () => {
    expect(parsePalette("corail")).toBe("corail");
    expect(parsePalette("lilas")).toBe("lilas");
    expect(parsePalette("pierre")).toBe("pierre");
  });

  it("retombe sur corail pour une valeur absente ou inconnue", () => {
    expect(DEFAULT_PALETTE).toBe("corail");
    expect(parsePalette(undefined)).toBe("corail");
    expect(parsePalette("fuchsia")).toBe("corail");
  });
});

describe("paletteCookie", () => {
  it("écrit le cookie vb-palette pour tout le site, valable un an", () => {
    expect(paletteCookie("lilas")).toBe("vb-palette=lilas; path=/; max-age=31536000; SameSite=Lax");
  });
});

describe("setPalette et readPaletteCookie", () => {
  afterEach(() => {
    clearCookie();
    document.documentElement.removeAttribute("data-palette");
  });

  it("applique la palette à <html> et la relit depuis le cookie", () => {
    setPalette("lilas");
    expect(document.documentElement.dataset.palette).toBe("lilas");
    expect(readPaletteCookie()).toBe("lilas");
  });

  it("relit corail quand aucun cookie n'est posé", () => {
    expect(readPaletteCookie()).toBe("corail");
  });
});

describe("PALETTE_SCRIPT", () => {
  afterEach(() => {
    clearCookie();
    document.documentElement.removeAttribute("data-palette");
  });

  it("pose data-palette sur <html> d'après le cookie", () => {
    document.cookie = paletteCookie("pierre");
    new Function(PALETTE_SCRIPT)();
    expect(document.documentElement.dataset.palette).toBe("pierre");
  });

  it("ignore une valeur de cookie inconnue", () => {
    document.cookie = `${PALETTE_COOKIE}=fuchsia; path=/`;
    new Function(PALETTE_SCRIPT)();
    expect(document.documentElement.hasAttribute("data-palette")).toBe(false);
  });
});

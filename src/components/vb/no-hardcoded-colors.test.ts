import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Critère d'acceptation du ticket #7 : aucune couleur en dur dans src/components/vb/, tout passe par les variables.
const DIR = join(process.cwd(), "src/components/vb");
const HARDCODED_COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab)\(|\[(?:#|color:)/i;
const PALETTE_UTILITY = /\b(?:bg|text|border|ring|fill|stroke|from|to|via)-(?:white|black|zinc|gray|slate|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d+)?\b/;

const sources = readdirSync(DIR).filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file));

describe("composants vb", () => {
  it.each(sources)("%s n'utilise aucune couleur en dur", (file) => {
    const code = readFileSync(join(DIR, file), "utf8");
    expect(code).not.toMatch(HARDCODED_COLOR);
    expect(code).not.toMatch(PALETTE_UTILITY);
  });
});

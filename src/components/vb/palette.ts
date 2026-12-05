// Contrat des palettes (partagé avec le menu de #8) : nom du cookie, valeurs, écriture.
// `:root` porte « corail » ; `[data-palette="lilas"]` et `[data-palette="pierre"]` redéfinissent les variables (globals.css).

export const PALETTE_COOKIE = "vb-palette";
export const PALETTES = ["corail", "lilas", "pierre"] as const;
export type Palette = (typeof PALETTES)[number];
export const DEFAULT_PALETTE: Palette = "corail";

export const PALETTE_LABELS: Record<Palette, string> = {
  corail: "Corail et prune",
  lilas: "Lilas et aubergine",
  pierre: "Pierre et signal",
};

const ONE_YEAR = 60 * 60 * 24 * 365;

export function parsePalette(value: string | null | undefined): Palette {
  return PALETTES.find((palette) => palette === value) ?? DEFAULT_PALETTE;
}

export function paletteCookie(palette: Palette): string {
  return `${PALETTE_COOKIE}=${palette}; path=/; max-age=${ONE_YEAR}; SameSite=Lax`;
}

/**
 * Script en ligne exécuté dans <head> avant le premier rendu : lit le cookie et pose
 * `data-palette` sur <html>, sans flash et sans rendre le layout dynamique (cacheComponents).
 */
export const PALETTE_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${PALETTE_COOKIE}=([^;]*)/);var p=m&&decodeURIComponent(m[1]);if(${JSON.stringify(PALETTES)}.indexOf(p)>-1)document.documentElement.setAttribute("data-palette",p)}catch(e){}})()`;

/** Palette lue dans le cookie du navigateur. */
export function readPaletteCookie(): Palette {
  const match = document.cookie.match(new RegExp(`(?:^|; )${PALETTE_COOKIE}=([^;]*)`));
  return parsePalette(match ? decodeURIComponent(match[1]) : null);
}

/** Applique la palette à toute l'app et la mémorise (cookie). Côté navigateur uniquement. */
export function setPalette(palette: Palette) {
  document.documentElement.setAttribute("data-palette", palette);
  document.cookie = paletteCookie(palette);
}

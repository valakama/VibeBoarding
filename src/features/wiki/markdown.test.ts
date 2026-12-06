import { describe, expect, it } from "vitest";

import { hasVideo, parseWikiMarkdown } from "./markdown";

const text = (value: string) => ({ type: "text", text: value });

describe("parseWikiMarkdown : texte, titres, listes", () => {
  it("garde les lignes d'un texte brut dans un même paragraphe, comme avant", () => {
    expect(parseWikiMarkdown("Installer Node 22.\nLancer `pnpm dev` sur http://localhost:3000.")).toEqual([
      { type: "paragraph", lines: [[text("Installer Node 22.")], [text("Lancer `pnpm dev` sur http://localhost:3000.")]] },
    ]);
  });

  it("sépare les paragraphes par une ligne vide et ignore une page vide", () => {
    expect(parseWikiMarkdown("Un.\n\n\nDeux.")).toHaveLength(2);
    expect(parseWikiMarkdown("  \n")).toEqual([]);
  });

  it("reconnaît les titres ## et ###", () => {
    expect(parseWikiMarkdown("## Avant d'arriver\n### Le premier jour")).toEqual([
      { type: "heading", level: 2, content: [text("Avant d'arriver")] },
      { type: "heading", level: 3, content: [text("Le premier jour")] },
    ]);
  });

  it("regroupe les listes à puces et numérotées", () => {
    expect(parseWikiMarkdown("- Badge\n* Laptop\n\n1. Lire la charte\n2. Ouvrir une PR")).toEqual([
      { type: "list", ordered: false, items: [[text("Badge")], [text("Laptop")]] },
      { type: "list", ordered: true, items: [[text("Lire la charte")], [text("Ouvrir une PR")]] },
    ]);
  });

  it("met en gras et crée les liens http(s) ou relatifs", () => {
    expect(parseWikiMarkdown("Lis **la charte** puis [le guide](https://notion.so/guide) et [l'agenda](/agenda).")).toEqual([
      {
        type: "paragraph",
        lines: [
          [
            text("Lis "),
            { type: "strong", text: "la charte" },
            text(" puis "),
            { type: "link", text: "le guide", href: "https://notion.so/guide" },
            text(" et "),
            { type: "link", text: "l'agenda", href: "/agenda" },
            text("."),
          ],
        ],
      },
    ]);
  });
});

describe("parseWikiMarkdown : sécurité", () => {
  it("laisse le HTML brut en texte, sans l'interpréter", () => {
    expect(parseWikiMarkdown("<script>alert(1)</script>")).toEqual([
      { type: "paragraph", lines: [[text("<script>alert(1)</script>")]] },
    ]);
  });

  it("refuse les liens javascript: ou data: et garde leur texte", () => {
    expect(parseWikiMarkdown("[clic](javascript:alert(1)) [img](data:text/html,x)")).toEqual([
      { type: "paragraph", lines: [[text("[clic](javascript:alert(1)) [img](data:text/html,x)")]] },
    ]);
  });

  it("refuse les adresses vers un autre hôte (//hôte, /\\hôte)", () => {
    expect(parseWikiMarkdown("[a](//evil.example/x) [b](/\\evil.example/x)")).toEqual([
      { type: "paragraph", lines: [[text("[a](//evil.example/x) [b](/\\evil.example/x)")]] },
    ]);
    expect(parseWikiMarkdown("![x](/\\evil.example/x.png)")[0].type).toBe("paragraph");
  });

  it("ne transforme pas en lecteur un lien vidéo isolé dont l'adresse est refusée", () => {
    for (const line of ["//evil.example/x.mp4", "/\\evil.example/x.mp4", "[clic](javascript:alert(1).mp4)"]) {
      expect(parseWikiMarkdown(line)[0].type).toBe("paragraph");
    }
  });
});

describe("parseWikiMarkdown : vidéos", () => {
  it("transforme une ligne isolée YouTube en lecteur « nocookie »", () => {
    for (const url of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ"]) {
      expect(parseWikiMarkdown(url)).toEqual([
        { type: "video", player: "iframe", src: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ", title: "Vidéo YouTube" },
      ]);
    }
  });

  it("intègre Vimeo et Loom, avec le texte du lien comme titre", () => {
    expect(parseWikiMarkdown("[Mot du CEO](https://vimeo.com/76979871)")).toEqual([
      { type: "video", player: "iframe", src: "https://player.vimeo.com/video/76979871", title: "Mot du CEO" },
    ]);
    expect(parseWikiMarkdown("https://www.loom.com/share/0281766fa2d04bb788eaf19e65135184")).toEqual([
      { type: "video", player: "iframe", src: "https://www.loom.com/embed/0281766fa2d04bb788eaf19e65135184", title: "Vidéo Loom" },
    ]);
  });

  it("lit un fichier .mp4 ou .webm dans un lecteur natif", () => {
    expect(parseWikiMarkdown("Intro\n[Bienvenue chez Nébula](/wiki/bado-animations.mp4)")).toEqual([
      { type: "paragraph", lines: [[text("Intro")]] },
      { type: "video", player: "file", src: "/wiki/bado-animations.mp4", title: "Bienvenue chez Nébula" },
    ]);
    expect(parseWikiMarkdown("https://cdn.nebula.example/tuto.webm")).toEqual([
      { type: "video", player: "file", src: "https://cdn.nebula.example/tuto.webm", title: "Vidéo" },
    ]);
  });

  it("reconnaît un fichier vidéo dont l'adresse porte des paramètres", () => {
    expect(parseWikiMarkdown("/wiki/tuto.mp4?t=30")).toEqual([
      { type: "video", player: "file", src: "/wiki/tuto.mp4?t=30", title: "Vidéo" },
    ]);
  });

  it("garde un simple lien quand la vidéo est au milieu d'une phrase", () => {
    expect(parseWikiMarkdown("Regarde [la démo](https://youtu.be/dQw4w9WgXcQ) avant lundi.")).toEqual([
      {
        type: "paragraph",
        lines: [[text("Regarde "), { type: "link", text: "la démo", href: "https://youtu.be/dQw4w9WgXcQ" }, text(" avant lundi.")]],
      },
    ]);
  });

  it("dit si une page contient une vidéo", () => {
    expect(hasVideo("## Titre\nhttps://youtu.be/dQw4w9WgXcQ")).toBe(true);
    expect(hasVideo("Regarde https://youtu.be/dQw4w9WgXcQ demain.")).toBe(false);
    expect(hasVideo(null)).toBe(false);
  });
});

describe("parseWikiMarkdown : images, encadrés, check-lists", () => {
  it("affiche une image avec sa légende, si son adresse est sûre", () => {
    expect(parseWikiMarkdown("![Plan du 3e étage](/wiki/plan.png)")).toEqual([
      { type: "image", src: "/wiki/plan.png", alt: "Plan du 3e étage" },
    ]);
    expect(parseWikiMarkdown("![x](javascript:alert(1))")[0].type).toBe("paragraph");
  });

  it("crée un encadré « À savoir » ou « Attention »", () => {
    expect(parseWikiMarkdown("> [!NOTE]\n> Le badge est prêt **à l'accueil**.\n> Demande Karim.\nFin.")).toEqual([
      {
        type: "callout",
        variant: "note",
        lines: [[text("Le badge est prêt "), { type: "strong", text: "à l'accueil" }, text(".")], [text("Demande Karim.")]],
      },
      { type: "paragraph", lines: [[text("Fin.")]] },
    ]);
    expect(parseWikiMarkdown("> [!WARNING]\n> VPN obligatoire.")[0]).toMatchObject({ type: "callout", variant: "warning" });
  });

  it("garde en texte une citation `>` qui n'ouvre pas d'encadré", () => {
    expect(parseWikiMarkdown("> Une citation.\n> Suite.")).toEqual([
      { type: "paragraph", lines: [[text("Une citation.")]] },
      { type: "paragraph", lines: [[text("Suite.")]] },
    ]);
  });

  it("affiche une check-list en lecture seule", () => {
    expect(parseWikiMarkdown("- [ ] Récupérer le badge\n- [x] Signer le contrat")).toEqual([
      {
        type: "checklist",
        items: [
          { checked: false, content: [text("Récupérer le badge")] },
          { checked: true, content: [text("Signer le contrat")] },
        ],
      },
    ]);
  });
});

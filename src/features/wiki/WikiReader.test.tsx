import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import type { WikiPage } from "./search";
import { WikiReader } from "./WikiReader";

afterEach(cleanup);

const PAGES: WikiPage[] = [
  { id: "p1", title: "Charte front", content: "Composants React accessibles.\nTests Playwright pour chaque écran.", source: "Notion", url: null },
  { id: "p2", title: "Absences et congés", content: "Pose tes congés dans Lucca.", source: "Notion", url: null },
  {
    id: "p3",
    title: "Bienvenue chez Nébula en 2 minutes",
    content: "## Le mot de Bado\n[Bienvenue chez Nébula](/wiki/bado-animations.mp4)\nAussi sur [YouTube](https://youtu.be/dQw4w9WgXcQ) <b>demain</b>.",
    source: "Notion",
    url: null,
  },
];

describe("WikiReader", () => {
  it("ouvre la première page, puis celle choisie dans la liste", async () => {
    render(<WikiReader pages={PAGES} />);
    const reader = screen.getByRole("article");
    expect(within(reader).getByRole("heading", { name: "Charte front" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Absences et congés/ }));
    expect(within(screen.getByRole("article")).getByText("Pose tes congés dans Lucca.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Absences et congés/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("ouvre directement la page demandée", () => {
    render(<WikiReader pages={PAGES} initialPageId="p2" />);
    expect(within(screen.getByRole("article")).getByRole("heading", { name: "Absences et congés" })).toBeInTheDocument();
  });

  it("filtre la liste avec la recherche et le dit quand rien ne correspond", async () => {
    render(<WikiReader pages={PAGES} />);
    const search = screen.getByRole("searchbox", { name: "Rechercher dans le wiki" });

    await userEvent.type(search, "lucca");
    const list = screen.getByRole("list", { name: "Pages « Référence »" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(1);

    await userEvent.clear(search);
    await userEvent.type(search, "kubernetes");
    expect(screen.getByText("Aucune page ne correspond à « kubernetes ».")).toBeInTheDocument();
  });

  it("lit la vidéo de la page de démo et la signale dans la liste", async () => {
    render(<WikiReader pages={PAGES} />);
    expect(screen.getByRole("button", { name: /Bienvenue chez Nébula en 2 minutes.*vidéo/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Charte front.*vidéo/i })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Bienvenue chez Nébula en 2 minutes/ }));
    const reader = screen.getByRole("article");
    const video = within(reader).getByLabelText("Bienvenue chez Nébula");
    expect(video.tagName).toBe("VIDEO");
    expect(video).toHaveAttribute("src", "/wiki/bado-animations.mp4");
    expect(video).toHaveAttribute("controls");
    expect(video).not.toHaveAttribute("autoplay");
    expect(within(reader).getByRole("heading", { name: "Le mot de Bado" })).toBeInTheDocument();
    expect(within(reader).getByRole("link", { name: "YouTube" })).toHaveAttribute("href", "https://youtu.be/dQw4w9WgXcQ");
  });

  it("n'interprète pas le HTML brut du contenu", () => {
    render(<WikiReader pages={PAGES} initialPageId="p3" />);
    const reader = screen.getByRole("article");
    expect(within(reader).getByText(/<b>demain<\/b>/)).toBeInTheDocument();
    expect(reader.querySelector("b")).toBeNull();
  });

  it("affiche les encadrés, la check-list en lecture seule et les images", () => {
    const content = [
      "> [!NOTE]",
      "> Badge prêt à l'accueil.",
      "> [!WARNING]",
      "> VPN obligatoire.",
      "- [ ] Récupérer le badge",
      "- [x] Signer le contrat",
      "![Plan du 3e étage](/wiki/plan.png)",
    ].join("\n");
    render(<WikiReader pages={[{ id: "c", title: "Arrivée", content, source: "Notion", url: null }]} />);
    const reader = screen.getByRole("article");

    expect(within(reader).getByRole("complementary", { name: "À savoir" })).toHaveTextContent("Badge prêt à l'accueil.");
    expect(within(reader).getByRole("complementary", { name: "Attention" })).toHaveTextContent("VPN obligatoire.");
    const items = within(reader).getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("À faire : Récupérer le badge");
    expect(items[1]).toHaveTextContent("Fait : Signer le contrat");
    expect(within(reader).queryByRole("checkbox")).not.toBeInTheDocument();
    expect(within(reader).getByRole("img", { name: "Plan du 3e étage" })).toHaveAttribute("src", "/wiki/plan.png");
  });

  it("intègre une vidéo YouTube dans un lecteur titré, sans lecture automatique", () => {
    const page = { id: "yt", title: "Mot du CEO", content: "[Mot du CEO](https://www.youtube.com/watch?v=dQw4w9WgXcQ)", source: "Notion", url: null };
    render(<WikiReader pages={[page]} />);
    const frame = screen.getByTitle("Mot du CEO");
    expect(frame).toHaveAttribute("src", "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    expect(frame.getAttribute("allow")).not.toMatch(/autoplay/);
  });

  it("conserve le fond de la page sélectionnée au survol sans hover:bg-muted", () => {
    render(<WikiReader pages={PAGES} initialPageId="p1" />);
    const active = screen.getByRole("button", { name: /Charte front/ });
    const inactive = screen.getByRole("button", { name: /Absences et congés/ });

    expect(active.className).toContain("bg-secondary");
    expect(active.className).not.toContain("hover:bg-muted");
    expect(inactive.className).toContain("hover:bg-muted");
  });
});

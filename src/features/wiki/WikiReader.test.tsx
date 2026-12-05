import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import type { WikiPage } from "./search";
import { WikiReader } from "./WikiReader";

afterEach(cleanup);

const PAGES: WikiPage[] = [
  { id: "p1", title: "Charte front", content: "Composants React accessibles.\nTests Playwright pour chaque écran.", source: "Notion", url: null },
  { id: "p2", title: "Absences et congés", content: "Pose tes congés dans Lucca.", source: "Notion", url: null },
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
});

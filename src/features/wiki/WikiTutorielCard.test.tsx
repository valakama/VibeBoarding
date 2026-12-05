import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { WikiTutorielCardView } from "./WikiTutorielCardView";

afterEach(cleanup);

const REF_PAGES = [
  { id: "r1", label: "Notion · Setup poste dev", href: "/wiki" },
  { id: "r2", label: "Notion · Charte front", href: "/wiki" },
];

describe("WikiTutorielCardView", () => {
  it("affiche les 3 étapes (avec le buddy) et parcourt le tutoriel de 1/5 à 5/5", async () => {
    const user = userEvent.setup();
    render(<WikiTutorielCardView referencePages={REF_PAGES} />);

    expect(screen.getByText("Trouve l'info sans faire le tour des bureaux")).toBeInTheDocument();
    expect(screen.getByText("Sinon, demande à ton buddy")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Lancer le tutoriel · 3 min/i }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Étape 1/5")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Notion · Setup poste dev" })).toHaveAttribute(
      "href",
      "/wiki",
    );

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(screen.getByText("Étape 2/5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Précédent" }));
    expect(screen.getByText("Étape 1/5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(screen.getByText("Étape 5/5")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Terminer" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

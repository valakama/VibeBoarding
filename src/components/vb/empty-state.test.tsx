import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { EmptyState } from "./empty-state";

afterEach(cleanup);

describe("EmptyState", () => {
  it("affiche Bado au repos, le titre, le texte et l'action", () => {
    const { container } = render(
      <EmptyState title="Rien de prévu pour l'instant" action={<a href="/wiki">Explorer le wiki</a>}>
        Profites-en pour explorer le wiki.
      </EmptyState>,
    );
    expect(container.querySelector("img")).toHaveAttribute("data-state", "repos");
    expect(screen.getByText("Rien de prévu pour l'instant")).toBeInTheDocument();
    expect(screen.getByText("Profites-en pour explorer le wiki.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Explorer le wiki" })).toBeInTheDocument();
  });
});

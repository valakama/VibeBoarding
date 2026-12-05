import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { PALETTE_COOKIE } from "./palette";
import { PalettePicker } from "./palette-picker";

afterEach(() => {
  cleanup();
  document.cookie = `${PALETTE_COOKIE}=; path=/; max-age=0`;
  document.documentElement.removeAttribute("data-palette");
});

describe("PalettePicker", () => {
  it("propose les trois palettes et coche la palette active", () => {
    document.documentElement.setAttribute("data-palette", "lilas");
    render(<PalettePicker />);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: /Lilas et aubergine/ })).toBeChecked();
  });

  it("coche corail quand aucune palette n'est posée", () => {
    render(<PalettePicker />);
    expect(screen.getByRole("radio", { name: /Corail et prune/ })).toBeChecked();
  });

  it("applique la palette choisie à toute l'app et la mémorise", async () => {
    render(<PalettePicker />);
    await userEvent.click(screen.getByRole("radio", { name: /Pierre et signal/ }));
    expect(document.documentElement.dataset.palette).toBe("pierre");
    expect(document.cookie).toContain("vb-palette=pierre");
    expect(screen.getByRole("radio", { name: /Pierre et signal/ })).toBeChecked();
  });
});

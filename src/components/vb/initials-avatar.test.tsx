import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { avatarToneFor, InitialsAvatar, initialsOf } from "./initials-avatar";

afterEach(cleanup);

describe("initialsOf", () => {
  it("prend l'initiale du prénom et du nom", () => {
    expect(initialsOf("Michel Durand")).toBe("MD");
  });

  it("garde les accents et ignore les espaces en trop", () => {
    expect(initialsOf("  Élodie   Garnier ")).toBe("ÉG");
  });

  it("prend le premier et le dernier mot d'un nom composé", () => {
    expect(initialsOf("Jean Pierre de la Fontaine")).toBe("JF");
  });

  it("prend les deux premières lettres d'un nom seul", () => {
    expect(initialsOf("bado")).toBe("BA");
  });
});

describe("avatarToneFor", () => {
  it("donne toujours la même teinte pour un même nom", () => {
    expect(avatarToneFor("Amina Diallo")).toBe(avatarToneFor("Amina Diallo"));
  });
});

describe("InitialsAvatar", () => {
  it("affiche les initiales et donne le nom complet aux lecteurs d'écran", () => {
    render(<InitialsAvatar name="Claire Petit" />);
    expect(screen.getByRole("img", { name: "Claire Petit" })).toHaveTextContent("CP");
  });
});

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
  it("affiche la photo locale avec le bon alt pour une personne connue du seed", () => {
    render(<InitialsAvatar name="Claire Petit" />);
    const img = screen.getByRole("img", { name: "Claire Petit" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/avatars/claire-petit.jpg");
  });

  it("garde les initiales et donne le nom complet aux lecteurs d'écran pour un nom sans photo", () => {
    render(<InitialsAvatar name="Camille Laurent" />);
    const fallback = screen.getByRole("img", { name: "Camille Laurent" });
    expect(fallback.tagName).toBe("SPAN");
    expect(fallback).toHaveTextContent("CL");
  });
});

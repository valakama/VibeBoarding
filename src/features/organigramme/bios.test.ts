import { describe, expect, it } from "vitest";

import { PEOPLE } from "@/db/seed/data/org";

import { bioOf } from "./bios";

describe("bioOf : courte bio d'une personne de l'organigramme", () => {
  it("renvoie la bio d'une personne du seed", () => {
    expect(bioOf("Claire Petit")).toMatch(/\S/);
  });

  it("renvoie null pour un nom inconnu (personne ajoutée par l'admin ou le CSV)", () => {
    expect(bioOf("Camille Laurent")).toBeNull();
  });

  it.each(PEOPLE.map((person) => person.fullName))("%s a une bio non vide", (fullName) => {
    expect(bioOf(fullName)?.trim()).toBeTruthy();
  });
});

import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { PEOPLE } from "@/db/seed/data/org";

import { avatarPhotoFor, avatarSlugFor } from "./avatar-photos";

describe("avatarPhotoFor", () => {
  it("normalise les accents, la casse et les espaces pour retrouver la photo", () => {
    expect(avatarSlugFor("  Élodie   Garnier ")).toBe("elodie-garnier");
    expect(avatarPhotoFor("Élodie Garnier")).toBe("/avatars/elodie-garnier.jpg");
    expect(avatarPhotoFor("  ELODIE GARNIER ")).toBe("/avatars/elodie-garnier.jpg");
    expect(avatarPhotoFor("paul lefevre")).toBe("/avatars/paul-lefevre.jpg");
  });

  it("renvoie null pour un nom inconnu (ex. Camille Laurent créée en direct)", () => {
    expect(avatarPhotoFor("Camille Laurent")).toBeNull();
    expect(avatarPhotoFor("Inconnu Complet")).toBeNull();
    expect(avatarPhotoFor("")).toBeNull();
  });

  it("couvre chacune des 42 personnes de PEOPLE avec un fichier réel dans public/avatars/", () => {
    expect(PEOPLE).toHaveLength(42);
    for (const person of PEOPLE) {
      const url = avatarPhotoFor(person.fullName);
      expect(url, `Photo manquante dans la table pour ${person.fullName}`).not.toBeNull();
      const diskPath = join(process.cwd(), "public", url!);
      expect(existsSync(diskPath), `Fichier absent sur disque : ${diskPath}`).toBe(true);
    }
  });
});

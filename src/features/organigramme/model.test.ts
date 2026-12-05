import { describe, expect, it } from "vitest";

import {
  buildOrgHierarchy,
  filterOrgPeople,
  parseContactTopics,
  parseOrgCsv,
  type OrgPerson,
} from "./model";

const SAMPLE_PEOPLE: OrgPerson[] = [
  {
    id: "p-jeanne",
    fullName: "Jeanne Morel",
    jobTitle: "CEO",
    teamId: null,
    teamName: null,
    managerPersonId: null,
    managerName: null,
    email: "jeanne.morel@nebula.example",
    contactTopics: ["Vision", "Stratégie"],
  },
  {
    id: "p-karim",
    fullName: "Karim Haddad",
    jobTitle: "Responsable IT et Ops",
    teamId: "t-ops",
    teamName: "Ops",
    managerPersonId: "p-jeanne",
    managerName: "Jeanne Morel",
    email: "karim.haddad@nebula.example",
    contactTopics: ["Accès", "Matériel"],
  },
  {
    id: "p-mehdi",
    fullName: "Mehdi Amrani",
    jobTitle: "Administrateur systèmes",
    teamId: "t-ops",
    teamName: "Ops",
    managerPersonId: "p-karim",
    managerName: "Karim Haddad",
    email: "mehdi.amrani@nebula.example",
    contactTopics: ["Réseau", "VPN"],
  },
];

describe("filterOrgPeople", () => {
  it("trouve Karim en cherchant 'accès' ou 'acces' (insensible aux accents)", () => {
    expect(filterOrgPeople(SAMPLE_PEOPLE, "accès").map((p) => p.fullName)).toEqual([
      "Karim Haddad",
    ]);
    expect(filterOrgPeople(SAMPLE_PEOPLE, "acces").map((p) => p.fullName)).toEqual([
      "Karim Haddad",
    ]);
  });

  it("trouve par nom ou poste", () => {
    expect(filterOrgPeople(SAMPLE_PEOPLE, "mehdi").map((p) => p.fullName)).toEqual([
      "Mehdi Amrani",
    ]);
    expect(filterOrgPeople(SAMPLE_PEOPLE, "CEO").map((p) => p.fullName)).toEqual([
      "Jeanne Morel",
    ]);
  });
});

describe("buildOrgHierarchy", () => {
  it("sépare la direction (racines) et regroupe les équipes avec leur manager", () => {
    const tree = buildOrgHierarchy(SAMPLE_PEOPLE);
    expect(tree.leaders.map((p) => p.fullName)).toEqual(["Jeanne Morel"]);
    expect(tree.teams).toHaveLength(1);
    expect(tree.teams[0].teamName).toBe("Ops");
    expect(tree.teams[0].managers.map((m) => m.fullName)).toEqual(["Karim Haddad"]);
    expect(tree.teams[0].members.map((m) => m.fullName)).toEqual(["Mehdi Amrani"]);
  });
});

describe("parseOrgCsv", () => {
  it("signale 'Manager introuvable' ligne par ligne avant import", () => {
    const csv = [
      "nom,poste,équipe,manager,e-mail",
      "Jeanne Morel,CEO,, ,jeanne.morel@nebula.example",
      "Hugo Martin,Account executive,Sales,Inconnu Total,hugo.martin@nebula.example",
    ].join("\n");

    const result = parseOrgCsv(csv, []);
    expect(result.rows).toHaveLength(2);
    expect(result.rows[0].error).toBeNull();
    expect(result.rows[1].error).toBe("Manager introuvable");
    expect(result.errorCount).toBe(1);
  });

  it("accepte un manager déjà présent en base en mode fusion", () => {
    const csv = [
      "nom,poste,équipe,manager,e-mail",
      "Camille Laurent,Développeuse,Produit,Claire Petit,camille.laurent@nebula.example",
    ].join("\n");

    const result = parseOrgCsv(csv, ["Claire Petit"]);
    expect(result.errorCount).toBe(0);
    expect(result.rows[0].managerName).toBe("Claire Petit");
  });

  it("découpe proprement les sujets 'Me contacter pour'", () => {
    expect(parseContactTopics("Accès, Matériel,  VPN ,")).toEqual([
      "Accès",
      "Matériel",
      "VPN",
    ]);
  });
});

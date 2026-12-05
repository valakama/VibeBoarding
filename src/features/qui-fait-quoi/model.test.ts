import { describe, expect, it } from "vitest";

import {
  buildBuddyViewModel,
  buildContactRows,
  buildOrgTreeViewModel,
  type OrgPersonInput,
} from "./model";

const PEOPLE: OrgPersonInput[] = [
  { id: "p-jeanne", fullName: "Jeanne Morel", jobTitle: "CEO", teamId: null, managerPersonId: null, contactTopics: ["Vision", "Stratégie"] },
  { id: "p-claire", fullName: "Claire Petit", jobTitle: "Responsable Produit", teamId: "t-prod", managerPersonId: "p-jeanne", contactTopics: ["Priorités produit", "Roadmap"] },
  { id: "p-karim", fullName: "Karim Haddad", jobTitle: "Responsable IT et Ops", teamId: "t-ops", managerPersonId: "p-jeanne", contactTopics: ["Accès", "Matériel"] },
  { id: "p-laura", fullName: "Laura Nguyen", jobTitle: "Responsable RH", teamId: null, managerPersonId: "p-jeanne", contactTopics: ["Congés", "Mutuelle", "Paie"] },
  { id: "p-michel", fullName: "Michel Durand", jobTitle: "Développeur front-end", teamId: "t-prod", managerPersonId: "p-claire", contactTopics: [] },
  { id: "p-sarah", fullName: "Sarah Benali", jobTitle: "Product designer", teamId: "t-prod", managerPersonId: "p-claire", contactTopics: ["Maquettes", "UI"] },
  { id: "p-yanis", fullName: "Yanis Roux", jobTitle: "Développeur back-end", teamId: "t-prod", managerPersonId: "p-claire", contactTopics: ["API", "Base de données"] },
];

describe("buildOrgTreeViewModel", () => {
  it("construit le mini-organigramme autour de Michel, Claire, Jeanne et des responsables clés", () => {
    const tree = buildOrgTreeViewModel({
      people: PEOPLE,
      currentPersonId: "p-michel",
      teamId: "t-prod",
    });

    expect(tree.ceo?.fullName).toBe("Jeanne Morel");
    expect(tree.manager?.fullName).toBe("Claire Petit");
    expect(tree.me?.fullName).toBe("Michel Durand");
    expect(tree.teammates.map((t) => t.fullName)).toEqual(["Sarah Benali", "Yanis Roux"]);
    expect(tree.keyLeads.map((l) => l.fullName)).toEqual(["Karim Haddad", "Laura Nguyen"]);
  });
});

describe("buildContactRows", () => {
  it("formate les sujets de contact avec Karim et Laura en priorité", () => {
    const rows = buildContactRows({
      people: PEOPLE,
      managerPersonId: "p-claire",
      teamId: "t-prod",
    });

    expect(rows).toEqual([
      { personId: "p-karim", topics: "Accès, matériel", name: "Karim Haddad" },
      { personId: "p-laura", topics: "Congés, mutuelle", name: "Laura Nguyen" },
      { personId: "p-claire", topics: "Priorités produit, roadmap", name: "Claire Petit" },
      { personId: "p-sarah", topics: "Maquettes, UI", name: "Sarah Benali" },
    ]);
  });
});

describe("buildBuddyViewModel", () => {
  it("retourne le buddy principal et les référents des missions de l'étape en cours", () => {
    const vm = buildBuddyViewModel({
      buddy: { id: "p-yanis", fullName: "Yanis Roux", jobTitle: "Développeur back-end", email: "yanis.roux@nebula.example" },
      stages: [
        { id: "s0", period: "before_arrival", position: 0 },
        { id: "s1", period: "week_1", position: 1 },
        { id: "s2", period: "weeks_2_3", position: 2 },
      ],
      missions: [
        { id: "m1", stageId: "s1", position: 0, title: "Configurer ton environnement", status: "done", referent: { id: "p-yanis", fullName: "Yanis Roux", jobTitle: "Développeur back-end" } },
        { id: "m2", stageId: "s1", position: 1, title: "Lire la charte front", status: "todo", referent: { id: "p-alex", fullName: "Alexandre Roy", jobTitle: "Tech lead" } },
        { id: "m3", stageId: "s2", position: 2, title: "Corriger un ticket", status: "todo", referent: { id: "p-yanis", fullName: "Yanis Roux", jobTitle: "Développeur back-end" } },
      ],
    });

    expect(vm.buddy?.fullName).toBe("Yanis Roux");
    expect(vm.currentStageLabel).toBe("Semaine 1");
    expect(vm.referents).toEqual([
      { missionId: "m1", missionTitle: "Configurer ton environnement", referentName: "Yanis Roux", referentRole: "Développeur back-end" },
      { missionId: "m2", missionTitle: "Lire la charte front", referentName: "Alexandre Roy", referentRole: "Tech lead" },
    ]);
  });
});

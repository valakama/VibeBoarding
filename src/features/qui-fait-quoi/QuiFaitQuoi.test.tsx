import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { BuddyCardView } from "./BuddyCardView";
import { QuiFaitQuoiCardView } from "./QuiFaitQuoiCardView";
import {
  buildBuddyViewModel,
  buildContactRows,
  buildOrgTreeViewModel,
  type OrgPersonInput,
} from "./model";

afterEach(cleanup);

const PEOPLE: OrgPersonInput[] = [
  { id: "p-jeanne", fullName: "Jeanne Morel", jobTitle: "CEO", teamId: null, managerPersonId: null, contactTopics: ["Vision", "Stratégie"] },
  { id: "p-claire", fullName: "Claire Petit", jobTitle: "Responsable Produit", teamId: "t-prod", managerPersonId: "p-jeanne", contactTopics: ["Priorités produit", "Roadmap"] },
  { id: "p-karim", fullName: "Karim Haddad", jobTitle: "Responsable IT et Ops", teamId: "t-ops", managerPersonId: "p-jeanne", contactTopics: ["Accès", "Matériel"] },
  { id: "p-laura", fullName: "Laura Nguyen", jobTitle: "Responsable RH", teamId: null, managerPersonId: "p-jeanne", contactTopics: ["Congés", "Mutuelle", "Paie"] },
  { id: "p-michel", fullName: "Michel Durand", jobTitle: "Développeur front-end", teamId: "t-prod", managerPersonId: "p-claire", contactTopics: [] },
  { id: "p-sarah", fullName: "Sarah Benali", jobTitle: "Product designer", teamId: "t-prod", managerPersonId: "p-claire", contactTopics: ["Maquettes", "UI"] },
];

describe("QuiFaitQuoiCardView", () => {
  it("affiche l'arbre, les contacts Karim/Laura et le lien vers /organigramme", () => {
    const tree = buildOrgTreeViewModel({
      people: PEOPLE,
      currentPersonId: "p-michel",
      teamId: "t-prod",
    });
    const contacts = buildContactRows({
      people: PEOPLE,
      managerPersonId: "p-claire",
      teamId: "t-prod",
    });

    render(<QuiFaitQuoiCardView tree={tree} contacts={contacts} />);

    expect(screen.getByText("Jeanne Morel")).toBeInTheDocument();
    expect(screen.getByText("Michel Durand · toi")).toBeInTheDocument();
    expect(screen.getByText("Accès, matériel")).toBeInTheDocument();
    expect(screen.getByText("Congés, mutuelle")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir tout l'organigramme" })).toHaveAttribute(
      "href",
      "/organigramme",
    );
  });
});

describe("BuddyCardView", () => {
  it("affiche le buddy principal et les référents de la semaine", () => {
    const data = buildBuddyViewModel({
      buddy: { id: "p-yanis", fullName: "Yanis Roux", jobTitle: "Développeur back-end", email: null },
      stages: [{ id: "s1", period: "week_1", position: 1 }],
      missions: [
        {
          id: "m3",
          stageId: "s1",
          position: 0,
          title: "Lire la charte d’architecture front-end",
          status: "todo",
          referent: { id: "p-alex", fullName: "Alexandre Roy", jobTitle: "Tech lead" },
        },
      ],
    });

    render(<BuddyCardView data={data} />);

    expect(screen.getByText("Ton buddy pour tout ce qui n'a pas de référent")).toBeInTheDocument();
    expect(screen.getByText("Yanis Roux")).toBeInTheDocument();
    expect(screen.getByText("Référents · Semaine 1")).toBeInTheDocument();
    expect(screen.getByText("Alexandre Roy")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Lire la charte d’architecture front-end" }),
    ).toHaveAttribute("href", "/missions/m3");
  });
});

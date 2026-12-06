import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { bioOf } from "./bios";
import type { OrgPerson } from "./model";
import { OrgChartExplorer } from "./OrgChartExplorer";

afterEach(cleanup);

function person(fullName: string, overrides: Partial<OrgPerson> = {}): OrgPerson {
  return {
    id: fullName,
    fullName,
    jobTitle: "Responsable Produit",
    teamId: "produit",
    teamName: "Produit",
    managerPersonId: null,
    managerName: null,
    email: null,
    contactTopics: [],
    ...overrides,
  };
}

async function openCard(fullName: string, people: OrgPerson[]) {
  render(<OrgChartExplorer people={people} />);
  await userEvent.click(screen.getByRole("button", { name: new RegExp(fullName) }));
  return screen.getByRole("dialog");
}

describe("OrgChartExplorer : bio dans la fiche d'une personne", () => {
  it("affiche la bio quand la personne en a une", async () => {
    const dialog = await openCard("Claire Petit", [person("Claire Petit")]);

    expect(within(dialog).getByText(bioOf("Claire Petit")!)).toBeInTheDocument();
  });

  it("n'affiche aucun bloc de bio quand la personne n'en a pas", async () => {
    const dialog = await openCard("Camille Laurent", [person("Camille Laurent")]);

    expect(within(dialog).queryByTestId("person-bio")).not.toBeInTheDocument();
    expect(within(dialog).getByText("Me contacter pour…")).toBeInTheDocument();
  });
});

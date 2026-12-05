import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import type { OnboardeeRow } from "./dashboard";
import { KpiRow } from "./KpiRow";
import { OnboardeesTableView } from "./OnboardeesTableView";
import { TeamObjectivesCard } from "./TeamObjectivesCard";

afterEach(cleanup);

const SOFIA: OnboardeeRow = {
  id: "sofia",
  name: "Sofia Martins",
  jobTitle: "QA engineer",
  arrivalDate: "2026-12-13",
  status: "draft_ready",
  stageTitle: null,
  progress: null,
  missions: null,
};

const INES: OnboardeeRow = {
  id: "ines",
  name: "Inès Lambert",
  jobTitle: "Data analyst",
  arrivalDate: "2026-11-16",
  status: "late",
  stageTitle: "Première contribution",
  progress: 58,
  missions: { done: 7, inProgress: 4, late: 1 },
};

describe("OnboardeesTableView", () => {
  it("affiche chaque onboardé avec son poste, son arrivée, son étape, son avancement et ses missions", () => {
    render(<OnboardeesTableView rows={[INES]} />);
    const line = screen.getByRole("row", { name: /Inès Lambert/ });
    expect(within(line).getByText("Data analyst")).toBeInTheDocument();
    expect(within(line).getByText("16 nov.")).toBeInTheDocument();
    expect(within(line).getByText("Première contribution")).toBeInTheDocument();
    expect(within(line).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "58");
    expect(within(line).getByText("7 terminées")).toBeInTheDocument();
    expect(within(line).getByText("4 en cours")).toBeInTheDocument();
    expect(within(line).getByText("1 en retard")).toBeInTheDocument();
    expect(within(line).getByRole("link", { name: "Voir Inès Lambert" })).toHaveAttribute("href", "/manager/onboardes/ines");
  });

  it("mène le brouillon à relire vers la page de relecture", () => {
    render(<OnboardeesTableView rows={[SOFIA]} />);
    expect(screen.getByRole("link", { name: "Brouillon à relire" })).toHaveAttribute(
      "href",
      "/manager/onboardes/sofia/brouillon",
    );
  });

  it("affiche la santé d'un parcours actif", () => {
    render(<OnboardeesTableView rows={[INES, { ...INES, id: "t", name: "Thomas Girard", status: "blocked" }]} />);
    expect(within(screen.getByRole("row", { name: /Inès/ })).getByText("En retard")).toBeInTheDocument();
    expect(within(screen.getByRole("row", { name: /Thomas/ })).getByText("Bloqué")).toBeInTheDocument();
  });

  it("filtre le tableau par nom", async () => {
    render(<OnboardeesTableView rows={[SOFIA, INES]} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Rechercher un onboardé" }), "ines");
    expect(screen.getByRole("row", { name: /Inès Lambert/ })).toBeInTheDocument();
    expect(screen.queryByRole("row", { name: /Sofia Martins/ })).not.toBeInTheDocument();
  });

  it("le dit quand aucun onboardé ne correspond", async () => {
    render(<OnboardeesTableView rows={[SOFIA]} />);
    await userEvent.type(screen.getByRole("searchbox", { name: "Rechercher un onboardé" }), "zzz");
    expect(screen.getByText("Aucun onboardé ne correspond à « zzz ».")).toBeInTheDocument();
  });
});

describe("KpiRow", () => {
  it("affiche les quatre indicateurs", () => {
    render(<KpiRow kpis={{ active: 4, missionsDone: 23, missionsTotal: 41, inProgress: 12, late: 6 }} />);
    const region = screen.getByRole("region", { name: "Indicateurs clés" });
    expect(within(region).getByText("Onboardés actifs").nextSibling).toHaveTextContent("4");
    expect(within(region).getByText("Missions terminées").nextSibling).toHaveTextContent("23 / 41");
    expect(within(region).getByText("En cours").nextSibling).toHaveTextContent("12");
    expect(within(region).getByText("En retard").nextSibling).toHaveTextContent("6");
  });
});

describe("TeamObjectivesCard", () => {
  it("affiche chaque objectif avec le nombre d'onboardés l'ayant atteint", () => {
    render(<TeamObjectivesCard objectives={[{ id: "1", title: "Livrer la v2", reached: 3, total: 4 }]} />);
    expect(screen.getByRole("heading", { name: "Objectifs d'équipe" })).toBeInTheDocument();
    expect(screen.getByText("Livrer la v2").closest("li")).toHaveTextContent("3/4");
    expect(screen.getByText("Nombre d'onboardés ayant atteint l'objectif.")).toBeInTheDocument();
  });

  it("le dit quand l'équipe n'a pas d'objectif", () => {
    render(<TeamObjectivesCard objectives={[]} />);
    expect(screen.getByText("Aucun objectif d'équipe pour l'instant.")).toBeInTheDocument();
  });
});

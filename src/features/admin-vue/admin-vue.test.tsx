import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AdminKpis } from "./AdminKpis";
import { ArrivalsChart } from "./ArrivalsChart";
import { MissionStatusChart } from "./MissionStatusChart";
import { OnboardingStatusChart } from "./OnboardingStatusChart";
import { PeriodSelect } from "./PeriodSelect";
import type { AdminKpis as AdminKpisData } from "./stats";
import { TeamSupportChart } from "./TeamSupportChart";
import { WatchlistTable } from "./WatchlistTable";

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => router }));

beforeEach(() => {
  // Recharts mesure son conteneur : jsdom n'a pas de ResizeObserver.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(cleanup);

const KPIS: AdminKpisData = {
  activeCount: 14,
  teamCount: 5,
  averageProgress: 62,
  progressDelta: 8,
  comparisonLabel: "vs trimestre précédent",
  lateMissions: 9,
  totalMissions: 218,
  autonomyDays: 38,
};

function tile(label: string) {
  return screen.getByText(label).closest("div")!;
}

describe("AdminKpis", () => {
  it("affiche les quatre indicateurs de la planche", () => {
    render(<AdminKpis kpis={KPIS} />);
    expect(within(tile("Onboardings en cours")).getByText("14")).toBeInTheDocument();
    expect(within(tile("Onboardings en cours")).getByText("dans 5 équipes")).toBeInTheDocument();
    expect(within(tile("Avancement moyen")).getByText("62 %")).toBeInTheDocument();
    expect(within(tile("Avancement moyen")).getByText("+8 pts vs trimestre précédent")).toBeInTheDocument();
    expect(within(tile("Missions en retard")).getByText("9")).toBeInTheDocument();
    expect(within(tile("Missions en retard")).getByText("sur 218 missions")).toBeInTheDocument();
    expect(within(tile("Délai moyen d'autonomie")).getByText("38 j")).toBeInTheDocument();
    expect(within(tile("Délai moyen d'autonomie")).getByText("objectif : 45 jours")).toBeInTheDocument();
  });

  it("affiche une baisse et l'absence de données sans inventer de chiffre", () => {
    render(
      <AdminKpis
        kpis={{ ...KPIS, teamCount: 1, averageProgress: null, progressDelta: -3, autonomyDays: null }}
      />,
    );
    expect(screen.getByText("dans 1 équipe")).toBeInTheDocument();
    expect(within(tile("Avancement moyen")).getByText("—")).toBeInTheDocument();
    expect(screen.getByText("-3 pts vs trimestre précédent")).toBeInTheDocument();
    expect(within(tile("Délai moyen d'autonomie")).getByText("—")).toBeInTheDocument();
  });
});

describe("TeamSupportChart", () => {
  const SUPPORT = {
    averageProgress: 62,
    teams: [
      { name: "Data", onboardees: 2, averageProgress: 71, lateOnboardees: 0 },
      { name: "Sales", onboardees: 4, averageProgress: 48, lateOnboardees: 2 },
    ],
    supportMessages: ["L'équipe Sales a besoin de soutien : 2 onboardés en retard"],
  };

  it("présente les équipes dans l'ordre reçu (alphabétique), sans rang", () => {
    render(<TeamSupportChart support={SUPPORT} />);
    const chart = screen.getByRole("list", { name: /Avancement moyen par équipe/ });
    expect(chart).toHaveAccessibleName("Avancement moyen par équipe : Data 71 %, Sales 48 %");
    const names = within(chart)
      .getAllByRole("listitem")
      .map((item) => item.querySelector("strong")?.textContent);
    expect(names).toEqual(["Data", "Sales"]);
    expect(screen.queryByText(/1er|#1|rang/i)).not.toBeInTheDocument();
  });

  it("affiche le message de soutien", () => {
    render(<TeamSupportChart support={SUPPORT} />);
    expect(screen.getByText("L'équipe Sales a besoin de soutien : 2 onboardés en retard")).toBeInTheDocument();
  });
});

describe("OnboardingStatusChart", () => {
  it("décompte les parcours dans les temps, en retard et bloqués", () => {
    render(<OnboardingStatusChart counts={{ on_track: 8, late: 4, blocked: 2 }} />);
    expect(screen.getByRole("img")).toHaveAccessibleName(
      "Onboardings en cours : 8 dans les temps, 4 en retard, 2 bloqués",
    );
    const legend = screen.getByRole("list");
    expect(within(legend).getByText("Dans les temps").nextSibling).toHaveTextContent("8");
    expect(within(legend).getByText("Bloqué").nextSibling).toHaveTextContent("2");
  });
});

describe("ArrivalsChart", () => {
  it("résume les arrivées par mois, avec les prévues", () => {
    render(
      <ArrivalsChart
        months={[
          { month: "2026-11", label: "nov.", arrived: 6, planned: 0 },
          { month: "2026-12", label: "déc.", arrived: 1, planned: 3 },
        ]}
      />,
    );
    expect(screen.getByRole("img")).toHaveAccessibleName("Arrivées par mois : nov. 6, déc. 1 et 3 prévues");
  });
});

describe("MissionStatusChart", () => {
  it("répartit les missions et compare missions d'équipe et personnelles", () => {
    render(
      <MissionStatusChart
        breakdown={{ total: 218, done: 148, inProgress: 61, late: 9, teamDonePercent: 71, personalDonePercent: 66 }}
        periodLabel="ce trimestre"
      />,
    );
    expect(screen.getByText("218 missions des parcours de ce trimestre")).toBeInTheDocument();
    const done = screen.getByText("Terminées").closest("li")!;
    expect(done).toHaveTextContent("148");
    expect(done).toHaveTextContent("68 %");
    expect(screen.getByText("Missions d'équipe : 71 % terminées. Missions personnelles : 66 %.")).toBeInTheDocument();
  });
});

describe("WatchlistTable", () => {
  it("liste les onboardés à surveiller avec équipe, manager, avancement et retards", () => {
    render(
      <WatchlistTable
        rows={[
          {
            id: "amina",
            name: "Amina Diallo",
            teamName: "Produit",
            managerName: "Claire Petit",
            progress: 41,
            lateMissions: 3,
            health: "late",
          },
          {
            id: "hugo",
            name: "Hugo Martin",
            teamName: "Sales",
            managerName: "Marc Leroy",
            progress: 22,
            lateMissions: 1,
            health: "blocked",
          },
        ]}
      />,
    );
    const amina = screen.getByRole("row", { name: /Amina Diallo/ });
    expect(amina).toHaveTextContent("Produit");
    expect(amina).toHaveTextContent("Claire Petit");
    expect(amina).toHaveTextContent("41 %");
    expect(amina).toHaveTextContent("3 missions");
    expect(screen.getByRole("row", { name: /Hugo Martin/ })).toHaveTextContent("1 mission · bloqué");
  });

  it("rassure quand personne n'est en difficulté", () => {
    render(<WatchlistTable rows={[]} />);
    expect(screen.getByText("Personne n'est en retard ni bloqué. Tout roule !")).toBeInTheDocument();
  });
});

describe("PeriodSelect", () => {
  it("change la période dans l'URL", async () => {
    render(<PeriodSelect period="quarter" />);
    const select = screen.getByLabelText("Période");
    expect(select).toHaveValue("trimestre");

    await userEvent.selectOptions(select, "Ce mois-ci");

    expect(router.push).toHaveBeenCalledWith("/admin?periode=mois");
  });
});

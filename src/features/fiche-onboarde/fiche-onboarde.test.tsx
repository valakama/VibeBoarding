import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { FicheMission, FicheStage } from "./fiche";
import { FicheHeader } from "./FicheHeader";
import { JourneyAnalysisCard } from "./JourneyAnalysisCard";
import { JourneyProgressCard } from "./JourneyProgressCard";
import { OnboardeeCommentsCard } from "./OnboardeeCommentsCard";

const remind = vi.hoisted(() => vi.fn().mockResolvedValue({ ok: true }));
vi.mock("@/features/manager-suivi/actions", () => ({ remindOnboardeeAction: remind }));
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

afterEach(cleanup);

const TODAY = "2026-12-03";

function mission(overrides: Partial<FicheMission> & { title: string }): FicheMission {
  return { id: overrides.title, status: "todo", dueDate: null, completedAt: null, feedback: null, ...overrides };
}

const STAGES: FicheStage[] = [
  {
    id: "s1",
    title: "Découvrir Nébula",
    period: "week_1",
    position: 0,
    missions: [
      mission({ title: "Configurer tes accès", status: "done", completedAt: new Date("2026-12-02T10:00:00Z"), feedback: { useful: true, comment: "Pratique" } }),
      mission({ title: "Dossier RH", dueDate: "2026-12-01" }),
    ],
  },
  { id: "s2", title: "Prendre ses marques", period: "weeks_2_3", position: 1, missions: [mission({ title: "Démo de sprint" })] },
];

const BASE = {
  id: "onb-michel",
  status: "active" as const,
  name: "Michel Durand",
  jobTitle: "Développeur front",
  teamName: "Produit",
  arrivalDate: "2026-11-30",
  activatedAt: null,
  completedAt: null,
  stages: STAGES,
};

describe("FicheHeader", () => {
  it("présente l'onboardé, son jour de parcours et sa santé", () => {
    render(<FicheHeader fiche={BASE} today={TODAY} />);
    expect(screen.getByRole("heading", { level: 1, name: "Michel Durand" })).toBeInTheDocument();
    expect(screen.getByText("Jour 4 · Produit")).toBeInTheDocument();
    expect(screen.getByText("Développeur front · Arrivée : 30 nov.")).toBeInTheDocument();
    expect(screen.getByText("En retard")).toHaveAttribute("data-status", "late");
    expect(screen.getByRole("link", { name: "Modifier le parcours" })).toHaveAttribute("href", "/manager/onboardes/onb-michel/modifier");
  });

  it("relance la mission la plus en retard", async () => {
    render(<FicheHeader fiche={BASE} today={TODAY} />);
    await userEvent.click(screen.getByRole("button", { name: "Relancer" }));
    expect(remind).toHaveBeenCalledWith("Dossier RH");
  });

  it("ne propose ni relance ni modification sur un parcours terminé", () => {
    render(<FicheHeader fiche={{ ...BASE, status: "completed" }} today={TODAY} />);
    expect(screen.getByText("Parcours terminé")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Relancer" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Modifier le parcours" })).not.toBeInTheDocument();
  });
});

describe("JourneyProgressCard", () => {
  it("montre les étapes et chaque mission avec son statut et son retour", () => {
    render(<JourneyProgressCard stages={STAGES} today={TODAY} />);
    expect(screen.getByRole("list", { name: "Étapes du parcours" })).toBeInTheDocument();

    const week1 = screen.getByRole("list", { name: "Missions · Découvrir Nébula" });
    const [access, rh] = within(week1).getAllByRole("listitem");
    expect(access).toHaveTextContent("Configurer tes accès");
    expect(within(access).getByText("Terminée")).toBeInTheDocument();
    expect(access).toHaveTextContent("Utile · « Pratique »");
    expect(within(rh).getByText("En retard")).toBeInTheDocument();
    expect(rh).toHaveTextContent("Pas encore de retour");
  });
});

describe("OnboardeeCommentsCard", () => {
  it("liste les commentaires, ou le dit quand il n'y en a pas", () => {
    const { unmount } = render(<OnboardeeCommentsCard stages={STAGES} />);
    const item = screen.getByRole("listitem");
    expect(item).toHaveTextContent("« Pratique »");
    expect(item).toHaveTextContent("Configurer tes accès");
    unmount();

    render(<OnboardeeCommentsCard stages={[]} />);
    expect(screen.getByText("Pas encore de commentaire sur les missions.")).toBeInTheDocument();
  });
});

describe("JourneyAnalysisCard", () => {
  it("montre ce qui a bien marché, ce qui a été plus compliqué et la durée", () => {
    render(
      <JourneyAnalysisCard
        analysis={{
          wentWell: { usefulMissions: [{ title: "Configurer tes accès", comment: "Pratique" }], stagesOnTime: ["Découvrir Nébula"] },
          harder: {
            lateStages: [{ title: "Prendre ses marques", lateMissions: 2, maxLateDays: 4 }],
            blockedPeriods: [{ from: "2026-09-16", to: "2026-09-25", workingDays: 7 }],
            notUsefulMissions: [{ title: "Quiz RGPD", comment: "Trop théorique" }],
          },
          duration: { days: 60, targetDays: 45, gapDays: 15 },
        }}
      />,
    );

    const well = screen.getByRole("region", { name: "Ce qui a bien marché" });
    expect(well).toHaveTextContent("Configurer tes accès");
    expect(well).toHaveTextContent("Découvrir Nébula");

    const harder = screen.getByRole("region", { name: "Ce qui a été plus compliqué" });
    expect(harder).toHaveTextContent("Prendre ses marques : 2 missions en retard (jusqu'à 4 jours ouvrés)");
    expect(harder).toHaveTextContent("7 jours ouvrés sans mission terminée, du 16 sept. au 25 sept.");
    expect(harder).toHaveTextContent("Quiz RGPD");
    expect(harder).toHaveTextContent("« Trop théorique »");

    expect(screen.getByText("Durée : 60 jours, soit 15 de plus que l'objectif de 45 jours.")).toBeInTheDocument();
  });
});

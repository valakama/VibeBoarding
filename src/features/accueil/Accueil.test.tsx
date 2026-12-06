import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { toggleSelfMissionActionMock, completeTourActionMock, toastMock } = vi.hoisted(() => ({
  toggleSelfMissionActionMock: vi.fn(),
  completeTourActionMock: vi.fn(),
  toastMock: Object.assign(vi.fn(), { success: vi.fn() }),
}));

vi.mock("./actions", () => ({
  toggleSelfMissionAction: toggleSelfMissionActionMock,
  completeTourAction: completeTourActionMock,
}));

vi.mock("sonner", () => ({
  toast: toastMock,
}));

import { AccueilHeader } from "./AccueilHeader";
import { MissionsCard } from "./MissionsCard";
import { ParcoursCard } from "./ParcoursCard";
import { TourProvider } from "./TourContext";
import { TourTarget, VisiteGuidee } from "./VisiteGuidee";
import {
  buildHeaderViewModel,
  buildMissionItems,
  buildParcoursViewModel,
  type AccueilMissionInput,
  type AccueilStageInput,
} from "./model";

const TODAY = "2026-12-05";

const STAGES: AccueilStageInput[] = [
  { id: "s0", period: "before_arrival", title: "Préparer ton arrivée", position: 0 },
  { id: "s1", period: "week_1", title: "Découvrir Nébula", position: 1 },
  { id: "s2", period: "weeks_2_3", title: "Première contribution", position: 2 },
  { id: "s3", period: "month_2", title: "Autonomie", position: 3 },
];

const MISSIONS: AccueilMissionInput[] = [
  {
    id: "m1",
    stageId: "s1",
    position: 0,
    title: "Configurer ton environnement de développement",
    kind: "personal",
    validationType: "self",
    status: "done",
    dueDate: "2026-12-03",
    completedAt: new Date("2026-12-03T15:10:00Z"),
    sources: [{ id: "src1", provider: "notion", title: "Setup poste dev" }],
  },
  {
    id: "m2",
    stageId: "s1",
    position: 1,
    title: "Rencontrer Sarah, ta référente design",
    kind: "personal",
    validationType: "self",
    status: "done",
    dueDate: "2026-12-04",
    completedAt: new Date("2026-12-04T13:30:00Z"),
    sources: [],
  },
  {
    id: "m3",
    stageId: "s1",
    position: 2,
    title: "Lire la charte d’architecture front-end",
    kind: "personal",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-07",
    completedAt: null,
    sources: [{ id: "src2", provider: "notion", title: "Charte front" }],
  },
  {
    id: "m4",
    stageId: "s1",
    position: 3,
    title: "Compléter ton dossier RH et ta mutuelle",
    kind: "personal",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-04",
    completedAt: null,
    sources: [{ id: "src3", provider: "drive", title: "Dossier RH" }],
  },
  {
    id: "m5",
    stageId: "s2",
    position: 4,
    title: "Corriger un premier ticket « good first issue »",
    kind: "team",
    validationType: "manager",
    status: "todo",
    dueDate: "2026-12-10",
    completedAt: null,
    sources: [{ id: "src4", provider: "notion", title: "Guide de contribution" }],
  },
  {
    id: "m6",
    stageId: "s2",
    position: 5,
    title: "Présenter ta contribution à la démo de sprint",
    kind: "team",
    validationType: "self",
    status: "todo",
    dueDate: "2026-12-11",
    completedAt: null,
    sources: [{ id: "src5", provider: "slack", title: "#produit" }],
  },
];

const PREREQS = [{ missionId: "m6", prerequisiteMissionId: "m5" }];

beforeEach(() => {
  vi.clearAllMocks();
  toggleSelfMissionActionMock.mockResolvedValue({ ok: true, completed: true });
  completeTourActionMock.mockResolvedValue({ ok: true });
});

afterEach(cleanup);

describe("AccueilHeader et ParcoursCard", () => {
  it("affiche le jour d'intégration, 33 %, Semaine 1 en cours et la prochaine mission", () => {
    const header = buildHeaderViewModel({
      firstName: "Michel",
      companyName: "Nébula",
      arrivalDate: "2026-12-02",
      today: TODAY,
      jobTitle: "Développeur front-end",
      teamName: "Produit",
      managerName: "Claire Petit",
    });
    const parcours = buildParcoursViewModel({
      companyName: "Nébula",
      stages: STAGES,
      missions: MISSIONS,
      prerequisites: PREREQS,
    });

    render(
      <TourProvider initialTourCompletedAt={new Date("2026-12-02T09:30:00Z")}>
        <AccueilHeader header={header} />
        <ParcoursCard parcours={parcours} />
      </TourProvider>,
    );

    expect(screen.getByText("Jour 4 de ton intégration chez Nébula")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Bonjour Michel" })).toBeInTheDocument();
    expect(
      screen.getByText("Développeur front-end · Équipe Produit · Manager : Claire Petit"),
    ).toBeInTheDocument();
    expect(screen.getByText("33 %")).toBeInTheDocument();
    expect(screen.getByText("2 missions terminées sur 6")).toBeInTheDocument();
    expect(screen.getByText("En cours · 2 missions sur 4")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Lire la charte d’architecture front-end/i }),
    ).toHaveAttribute("href", "/missions/m3");
  });
});

describe("MissionsCard", () => {
  const items = buildMissionItems({
    missions: MISSIONS,
    stages: STAGES,
    prerequisites: PREREQS,
    teamName: "Produit",
    today: TODAY,
  });

  it("filtre par onglet Équipe et affiche livrables manager et prérequis", async () => {
    const user = userEvent.setup();
    render(<MissionsCard initialMissions={items} />);

    expect(
      screen.getByText("Fortement recommandé : fais d'abord « Corriger un premier ticket « good first issue » »"),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Déposer le livrable" })).toHaveAttribute(
      "href",
      "/missions/m5",
    );

    await user.click(screen.getByRole("button", { name: "Équipe" }));

    expect(
      screen.queryByRole("link", { name: "Lire la charte d’architecture front-end" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Corriger un premier ticket « good first issue »" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Présenter ta contribution à la démo de sprint" }),
    ).toBeInTheDocument();
  });

  it("coche une mission self, appelle l'action et déclenche le toast avec lien", async () => {
    const user = userEvent.setup();
    render(<MissionsCard initialMissions={items} />);

    const checkbox = screen.getByRole("button", {
      name: "Marquer « Lire la charte d’architecture front-end » comme terminée",
    });
    await user.click(checkbox);

    expect(toggleSelfMissionActionMock).toHaveBeenCalledWith("m3");
    expect(toastMock.success).toHaveBeenCalledWith(
      "Bien joué ! Dis-nous si c'était utile",
      expect.objectContaining({
        description: expect.anything(),
      }),
    );
  });
});

describe("VisiteGuidee", () => {
  const header = buildHeaderViewModel({
    firstName: "Michel",
    companyName: "Nébula",
    arrivalDate: "2026-12-02",
    today: TODAY,
    jobTitle: "Développeur front-end",
    teamName: "Produit",
    managerName: "Claire Petit",
  });

  it("s'ouvre automatiquement à la première visite, parcourt 4 étapes et enregistre la fin", async () => {
    const user = userEvent.setup();
    render(
      <TourProvider initialTourCompletedAt={null}>
        <AccueilHeader header={header} />
        <VisiteGuidee />
      </TourProvider>,
    );

    expect(screen.getByRole("dialog", { name: "Visite guidée" })).toBeInTheDocument();
    expect(screen.getByText("Visite guidée · 1/4")).toBeInTheDocument();
    expect(screen.getByText("Ton parcours")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(screen.getByText("Visite guidée · 2/4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(screen.getByText("Visite guidée · 3/4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(screen.getByText("Visite guidée · 4/4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "C'est parti" }));
    expect(screen.queryByRole("dialog", { name: "Visite guidée" })).not.toBeInTheDocument();
    expect(completeTourActionMock).toHaveBeenCalledTimes(1);
  });

  it("reste fermée si déjà vue et s'ouvre au clic sur Revoir la visite guidée", async () => {
    const user = userEvent.setup();
    render(
      <TourProvider initialTourCompletedAt={new Date("2026-12-02T09:30:00Z")}>
        <AccueilHeader header={header} />
        <VisiteGuidee />
      </TourProvider>,
    );

    expect(screen.queryByRole("dialog", { name: "Visite guidée" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Revoir la visite guidée" }));
    expect(screen.getByRole("dialog", { name: "Visite guidée" })).toBeInTheDocument();
    expect(screen.getByText("Visite guidée · 1/4")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Passer" }));
    expect(screen.queryByRole("dialog", { name: "Visite guidée" })).not.toBeInTheDocument();
  });

  function renderTourOnCards() {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
    const view = render(
      <TourProvider initialTourCompletedAt={null}>
        <TourTarget id="parcours">
          <section>Carte Parcours</section>
        </TourTarget>
        <TourTarget id="missions">
          <section>Carte Missions</section>
        </TourTarget>
        <TourTarget id="agenda">
          <section>Carte Agenda</section>
        </TourTarget>
        <TourTarget id="qui-fait-quoi">
          <section>Carte Qui fait quoi</section>
        </TourTarget>
      </TourProvider>,
    );
    const target = (id: string) => view.container.querySelector(`[data-tour="${id}"]`) as HTMLElement;
    return { target, scrollIntoView };
  }

  it("à l'étape 2, la bulle « Tes missions » est contre la carte Missions, visée et amenée à l'écran", async () => {
    const user = userEvent.setup();
    const { target, scrollIntoView } = renderTourOnCards();

    expect(target("parcours")).toHaveAttribute("data-tour-active", "true");

    await user.click(screen.getByRole("button", { name: "Suivant" }));

    const missions = target("missions");
    expect(missions).toHaveAttribute("data-tour-active", "true");
    expect(target("parcours")).not.toHaveAttribute("data-tour-active");
    expect(within(missions).getByRole("dialog", { name: "Visite guidée" })).toBeInTheDocument();
    expect(within(missions).getByText("Tes missions")).toBeInTheDocument();
    expect(screen.getAllByRole("dialog", { name: "Visite guidée" })).toHaveLength(1);
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it("aux étapes 3 et 4, la bulle suit les cartes Agenda puis Qui fait quoi", async () => {
    const user = userEvent.setup();
    const { target } = renderTourOnCards();

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(within(target("agenda")).getByText("Ton agenda")).toBeInTheDocument();
    expect(target("agenda")).toHaveAttribute("data-tour-active", "true");

    await user.click(screen.getByRole("button", { name: "Suivant" }));
    expect(within(target("qui-fait-quoi")).getByText("Qui fait quoi")).toBeInTheDocument();
    expect(target("qui-fait-quoi")).toHaveAttribute("data-tour-active", "true");
  });

  it("« C'est parti » ferme la visite, retire le contour et enregistre la fin une fois", async () => {
    const user = userEvent.setup();
    const { target } = renderTourOnCards();

    for (let i = 0; i < 3; i++) await user.click(screen.getByRole("button", { name: "Suivant" }));
    await user.click(screen.getByRole("button", { name: "C'est parti" }));

    expect(screen.queryByRole("dialog", { name: "Visite guidée" })).not.toBeInTheDocument();
    expect(document.querySelector("[data-tour-active]")).toBeNull();
    expect(target("qui-fait-quoi")).toBeInTheDocument();
    expect(completeTourActionMock).toHaveBeenCalledTimes(1);
  });
});

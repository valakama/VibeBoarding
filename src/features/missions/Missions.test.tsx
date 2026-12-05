import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { toggleMock, submitMock, feedbackMock, toastMock } = vi.hoisted(() => ({
  toggleMock: vi.fn(),
  submitMock: vi.fn(),
  feedbackMock: vi.fn(),
  toastMock: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}));

vi.mock("./actions", () => ({
  toggleMissionCompletionAction: toggleMock,
  submitDeliverableAction: submitMock,
  saveMissionFeedbackAction: feedbackMock,
}));

vi.mock("sonner", () => ({ toast: toastMock }));

import { MissionDetailView } from "./MissionDetailView";
import { ParcoursView } from "./ParcoursView";
import { buildMissionDetailViewModel } from "./detail-model";
import { buildParcoursPageViewModel } from "./model";

const TODAY = "2026-12-05";

const STAGES = [
  { id: "s1", period: "week_1" as const, title: "Découvrir Nébula", objective: "Comprendre le produit", position: 0 },
  { id: "s2", period: "weeks_2_3" as const, title: "Première contribution", objective: "Livrer une PR", position: 1 },
];

const MISSIONS = [
  {
    id: "m1",
    stageId: "s1",
    position: 0,
    title: "Lire la charte front",
    kind: "personal" as const,
    validationType: "self" as const,
    status: "done" as const,
    dueDate: "2026-12-03",
    completedAt: new Date("2026-12-03T14:00:00Z"),
    objectiveId: "obj-1",
    tags: [{ id: "t-tech", label: "Technique" }],
  },
  {
    id: "m2",
    stageId: "s2",
    position: 1,
    title: "Corriger un ticket",
    kind: "team" as const,
    validationType: "manager" as const,
    status: "todo" as const,
    dueDate: "2026-12-10",
    completedAt: null,
    objectiveId: "obj-2",
    tags: [{ id: "t-eq", label: "Équipe" }],
  },
];

beforeEach(() => {
  vi.clearAllMocks();
  toggleMock.mockResolvedValue({ ok: true, completed: true });
  submitMock.mockResolvedValue({ ok: true });
  feedbackMock.mockResolvedValue({ ok: true });
});

afterEach(cleanup);

describe("ParcoursView", () => {
  it("affiche les objectifs, les étapes et filtre les missions par type", async () => {
    const user = userEvent.setup();
    const vm = buildParcoursPageViewModel({
      stages: STAGES,
      missions: MISSIONS,
      objectives: [
        { id: "obj-1", kind: "personal", title: "Être autonome" },
        { id: "obj-2", kind: "team", title: "Livrer la v2" },
      ],
      teamName: "Produit",
      today: TODAY,
    });

    render(<ParcoursView vm={vm} />);

    expect(screen.getByText("50 %")).toBeInTheDocument();
    expect(screen.getByText("Être autonome")).toBeInTheDocument();
    expect(screen.getByText("Livrer la v2")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Équipe" }));
    expect(screen.queryByRole("link", { name: "Lire la charte front" })).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Corriger un ticket" })).toBeInTheDocument();
  });
});

describe("MissionDetailView", () => {
  it("ouvre le contenu d'une source rattachée et enregistre un retour Pas utile", async () => {
    const user = userEvent.setup();
    const detail = buildMissionDetailViewModel({
      mission: {
        id: "m1",
        stageId: "s1",
        title: "Lire la charte front",
        description: "Parcours la charte.",
        why: "Éviter les allers-retours.",
        kind: "personal",
        validationType: "self",
        status: "done",
        dueDate: "2026-12-03",
        completedAt: new Date("2026-12-03T14:00:00Z"),
        deliverableUrl: null,
        deliverableNote: null,
        managerComment: null,
        objectiveTitle: "Être autonome",
        tags: [{ id: "t-tech", label: "Technique" }],
        referent: {
          id: "p-alex",
          fullName: "Alexandre Roy",
          jobTitle: "Tech lead",
          email: "alexandre.roy@nebula.example",
          contactTopics: ["Architecture", "Revue de code"],
        },
        sources: [
          {
            id: "s1",
            provider: "notion",
            title: "Charte front",
            content: "Composants React en TypeScript strict.",
            isReference: true,
          },
        ],
        calendarEvents: [],
      },
      stages: STAGES,
      allMissions: MISSIONS,
      prerequisites: [],
      feedback: null,
      teamName: "Produit",
      today: TODAY,
    });

    render(<MissionDetailView detail={detail} />);

    await user.click(screen.getByRole("button", { name: /Notion · Charte front/i }));
    expect(screen.getByText("Composants React en TypeScript strict.")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    await user.click(screen.getByRole("button", { name: "Pas utile" }));
    await user.type(screen.getByLabelText(/Commentaire/i), "Trop dense");
    await user.click(screen.getByRole("button", { name: "Enregistrer mon retour" }));

    expect(feedbackMock).toHaveBeenCalledWith({
      missionId: "m1",
      useful: false,
      comment: "Trop dense",
    });
  });

  it("soumet un livrable sur une mission validée par le manager", async () => {
    const user = userEvent.setup();
    const detail = buildMissionDetailViewModel({
      mission: {
        id: "m2",
        stageId: "s2",
        title: "Corriger un ticket",
        description: "Ouvre une PR.",
        why: "Découvrir le dépôt.",
        kind: "team",
        validationType: "manager",
        status: "todo",
        dueDate: "2026-12-10",
        completedAt: null,
        deliverableUrl: null,
        deliverableNote: null,
        managerComment: null,
        objectiveTitle: "Livrer la v2",
        tags: [{ id: "t-eq", label: "Équipe" }],
        referent: null,
        sources: [],
        calendarEvents: [],
      },
      stages: STAGES,
      allMissions: MISSIONS,
      prerequisites: [],
      feedback: null,
      teamName: "Produit",
      today: TODAY,
    });

    render(<MissionDetailView detail={detail} />);

    await user.type(screen.getByLabelText(/Lien du livrable/i), "https://github.com/nebula/app/pull/42");
    await user.type(screen.getByLabelText(/Un mot pour ton manager/i), "PR prête");
    await user.click(screen.getByRole("button", { name: "Demander la validation" }));

    expect(submitMock).toHaveBeenCalledWith({
      missionId: "m2",
      url: "https://github.com/nebula/app/pull/42",
      note: "PR prête",
    });
  });
});

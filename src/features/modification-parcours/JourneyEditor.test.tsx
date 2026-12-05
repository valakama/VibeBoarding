import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { Draft, DraftMission, DraftOptions } from "@/features/brouillon/types";

const { saveMock, pushMock, toastSuccessMock } = vi.hoisted(() => ({
  saveMock: vi.fn(),
  pushMock: vi.fn(),
  toastSuccessMock: vi.fn(),
}));

vi.mock("./actions", () => ({ saveJourneyChanges: saveMock }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushMock }) }));
vi.mock("sonner", () => ({ toast: { success: toastSuccessMock } }));

import { JourneyEditor } from "./JourneyEditor";

function mission(id: string, title: string, patch: Partial<DraftMission> = {}): DraftMission {
  return {
    id,
    title,
    description: "",
    why: "",
    kind: "personal",
    objectiveId: null,
    validationType: "self",
    referentPersonId: null,
    dueDate: "2026-12-10",
    tagIds: [],
    sourceItemIds: [],
    prerequisiteIds: [],
    ...patch,
  };
}

const draft: Draft = {
  buddyPersonId: null,
  stages: [
    {
      id: "s1",
      period: "week_1",
      title: "Semaine 1",
      objective: "",
      missions: [mission("m-done", "Configurer ton poste"), mission("m-todo", "Lire la charte")],
    },
    { id: "s2", period: "weeks_2_3", title: "Première contribution", objective: "", missions: [] },
  ],
};

const options: DraftOptions = { people: [], objectives: [], tags: [], sources: [] };
const onboardee = { onboardingId: "onb-michel", name: "Michel Durand", jobTitle: "Développeur front", arrivalDate: null };

function renderEditor() {
  render(<JourneyEditor onboardee={onboardee} initialDraft={draft} options={options} doneMissionIds={["m-done"]} />);
}

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

describe("JourneyEditor", () => {
  it("affiche les missions terminées en lecture seule", () => {
    renderEditor();
    const done = screen.getByRole("listitem", { name: "Mission : Configurer ton poste" });
    expect(within(done).getByText("Terminée")).toBeInTheDocument();
    expect(within(done).queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Modifier « Lire la charte »" })).toBeInTheDocument();
  });

  it("décale les échéances d'une étape sans toucher aux missions terminées, puis enregistre", async () => {
    saveMock.mockResolvedValue({ ok: true, summary: "1 échéance décalée au 13 déc." });
    const user = userEvent.setup();
    renderEditor();

    const stage = screen.getByRole("region", { name: "Étape 1 : Semaine 1" });
    await user.clear(within(stage).getByLabelText("Décaler l'étape de (jours)"));
    await user.type(within(stage).getByLabelText("Décaler l'étape de (jours)"), "3");
    await user.click(within(stage).getByRole("button", { name: "Décaler les échéances" }));
    await user.click(screen.getByRole("button", { name: "Enregistrer les changements" }));

    const sent: Draft = saveMock.mock.calls[0][1];
    expect(saveMock.mock.calls[0][0]).toBe("onb-michel");
    expect(sent.stages[0].missions.map((m) => m.dueDate)).toEqual(["2026-12-10", "2026-12-13"]);
    expect(toastSuccessMock).toHaveBeenCalledWith("Changements enregistrés : 1 échéance décalée au 13 déc.");
    expect(pushMock).toHaveBeenCalledWith("/manager/onboardes/onb-michel");
  });

  it("reporte une mission vers une autre étape", async () => {
    saveMock.mockResolvedValue({ ok: false, error: "Erreur de test" });
    const user = userEvent.setup();
    renderEditor();

    const stage = screen.getByRole("region", { name: "Étape 1 : Semaine 1" });
    await user.selectOptions(within(stage).getByLabelText("Mission à reporter"), "Lire la charte");
    await user.selectOptions(within(stage).getByLabelText("Vers l'étape"), "Première contribution");
    await user.click(within(stage).getByRole("button", { name: "Reporter" }));

    const target = screen.getByRole("region", { name: "Étape 2 : Première contribution" });
    expect(within(target).getByRole("listitem", { name: "Mission : Lire la charte" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Enregistrer les changements" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Erreur de test");
    expect(pushMock).not.toHaveBeenCalled();
  });
});

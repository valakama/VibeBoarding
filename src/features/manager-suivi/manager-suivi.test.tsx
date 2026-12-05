import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LateMissionsList } from "./LateMissionsList";
import { PendingValidationsList, type PendingValidation } from "./PendingValidationsList";
import { RecentFeedbackList, type RecentFeedback } from "./RecentFeedbackList";
import type { LateMissionRow } from "./suivi";

const actions = vi.hoisted(() => ({
  validateDeliverableAction: vi.fn(),
  returnDeliverableAction: vi.fn(),
  remindOnboardeeAction: vi.fn(),
}));
vi.mock("./actions", () => actions);

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("sonner", () => ({ toast }));

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

afterEach(cleanup);

const INES: PendingValidation = {
  id: "m-roadmap",
  title: "Atelier roadmap avec les Sales",
  onboardeeName: "Inès Lambert",
  deliverableUrl: "https://notion.so/nebula/roadmap",
  deliverableNote: "Voici mon livrable, dis-moi ce que tu en penses.",
  submittedLabel: "3 déc.",
};

describe("PendingValidationsList", () => {
  it("affiche l'onboardé, la mission, le lien du livrable, son mot et la date", () => {
    render(<PendingValidationsList items={[INES]} />);
    const item = screen.getByRole("listitem", { name: /Atelier roadmap avec les Sales/ });
    expect(within(item).getByText("Inès Lambert")).toBeInTheDocument();
    expect(within(item).getByRole("link", { name: "Voir le livrable" })).toHaveAttribute(
      "href",
      "https://notion.so/nebula/roadmap",
    );
    expect(within(item).getByText(/Voici mon livrable/)).toBeInTheDocument();
    expect(within(item).getByText(/3 déc\./)).toBeInTheDocument();
  });

  it("annonce qu'il n'y a rien à valider", () => {
    render(<PendingValidationsList items={[]} />);
    expect(screen.getByText("Aucun livrable à valider.")).toBeInTheDocument();
  });

  it("valide le livrable et le confirme", async () => {
    actions.validateDeliverableAction.mockResolvedValue({ ok: true });
    render(<PendingValidationsList items={[INES]} />);

    await userEvent.click(screen.getByRole("button", { name: "Valider" }));

    expect(actions.validateDeliverableAction).toHaveBeenCalledWith("m-roadmap");
    expect(toast.success).toHaveBeenCalledWith("Livrable validé");
  });

  it("affiche l'erreur renvoyée par le serveur", async () => {
    actions.validateDeliverableAction.mockResolvedValue({ ok: false, error: "Ce livrable n'attend plus de validation." });
    render(<PendingValidationsList items={[INES]} />);

    await userEvent.click(screen.getByRole("button", { name: "Valider" }));

    expect(toast.error).toHaveBeenCalledWith("Ce livrable n'attend plus de validation.");
  });

  it("exige un commentaire avant de renvoyer", async () => {
    render(<PendingValidationsList items={[INES]} />);

    await userEvent.click(screen.getByRole("button", { name: "Renvoyer" }));
    await userEvent.click(screen.getByRole("button", { name: "Envoyer le retour" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Explique ce qu'il faut reprendre.");
    expect(actions.returnDeliverableAction).not.toHaveBeenCalled();
  });

  it("renvoie le livrable avec le commentaire", async () => {
    actions.returnDeliverableAction.mockResolvedValue({ ok: true });
    render(<PendingValidationsList items={[INES]} />);

    await userEvent.click(screen.getByRole("button", { name: "Renvoyer" }));
    await userEvent.type(screen.getByLabelText("Ce qu'il faut reprendre"), "Ajoute les chiffres.");
    await userEvent.click(screen.getByRole("button", { name: "Envoyer le retour" }));

    expect(actions.returnDeliverableAction).toHaveBeenCalledWith("m-roadmap", "Ajoute les chiffres.");
    expect(toast.success).toHaveBeenCalledWith("Livrable renvoyé");
  });
});

function late(index: number): LateMissionRow {
  return {
    id: `late-${index}`,
    title: `Mission ${index}`,
    onboardeeName: "Amina Diallo",
    lateLabel: `+${10 - index} j`,
    kindLabel: "mission d'équipe",
  };
}

describe("LateMissionsList", () => {
  const SIX = [1, 2, 3, 4, 5, 6].map(late);

  it("décrit chaque retard comme la planche", () => {
    render(<LateMissionsList rows={[late(1)]} />);
    const item = screen.getByRole("listitem");
    expect(within(item).getByText("+9 j")).toBeInTheDocument();
    expect(within(item).getByText("Mission 1")).toBeInTheDocument();
    expect(within(item).getByText("Amina Diallo · mission d'équipe")).toBeInTheDocument();
  });

  it("montre les trois plus gros retards, puis déplie la liste complète", async () => {
    render(<LateMissionsList rows={SIX} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);

    await userEvent.click(screen.getByRole("button", { name: "Voir les 6 missions en retard" }));

    expect(screen.getAllByRole("listitem")).toHaveLength(6);
  });

  it("ne propose pas de déplier quand tout est visible", () => {
    render(<LateMissionsList rows={SIX.slice(0, 3)} />);
    expect(screen.queryByRole("button", { name: /Voir les/ })).not.toBeInTheDocument();
  });

  it("annonce qu'aucune mission n'est en retard", () => {
    render(<LateMissionsList rows={[]} />);
    expect(screen.getByText("Aucune mission en retard. Bravo à l'équipe !")).toBeInTheDocument();
  });

  it("relance l'onboardé et affiche « Relance envoyée »", async () => {
    actions.remindOnboardeeAction.mockResolvedValue({ ok: true });
    render(<LateMissionsList rows={[late(1)]} />);

    await userEvent.click(screen.getByRole("button", { name: "Relancer" }));

    expect(actions.remindOnboardeeAction).toHaveBeenCalledWith("late-1");
    expect(toast.success).toHaveBeenCalledWith("Relance envoyée");
  });
});

describe("RecentFeedbackList", () => {
  const FEEDBACK: RecentFeedback = {
    id: "f1",
    useful: false,
    comment: "La doc n'était pas à jour.",
    missionTitle: "Configurer ton environnement",
    onboardeeName: "Michel Durand",
    dateLabel: "2 déc.",
  };

  it("affiche l'avis, le commentaire, la mission, l'onboardé et la date", () => {
    render(<RecentFeedbackList items={[FEEDBACK, { ...FEEDBACK, id: "f2", useful: true, comment: null }]} />);
    const [first, second] = screen.getAllByRole("listitem");
    expect(within(first).getByText("Pas utile")).toBeInTheDocument();
    expect(within(first).getByText(/La doc n'était pas à jour/)).toBeInTheDocument();
    expect(within(first).getByText("Configurer ton environnement")).toBeInTheDocument();
    expect(within(first).getByText("Michel Durand · 2 déc.")).toBeInTheDocument();
    expect(within(second).getByText("Utile")).toBeInTheDocument();
  });

  it("annonce qu'il n'y a pas encore de retour", () => {
    render(<RecentFeedbackList items={[]} />);
    expect(screen.getByText("Pas encore de retour de l'équipe.")).toBeInTheDocument();
  });
});

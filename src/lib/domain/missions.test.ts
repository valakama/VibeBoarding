import { describe, expect, it } from "vitest";

import {
  canReview,
  canSelfComplete,
  canSubmitDeliverable,
  isLate,
  lateWorkingDays,
  missionDisplayStatus,
} from "./missions";

// Repères : 2026-12-04 (ven), 2026-12-05 (sam), 2026-12-07 (lun).
const today = "2026-12-07";

describe("Retard d'une mission", () => {
  it("est en retard si l'échéance est passée et la mission non terminée", () => {
    expect(isLate({ status: "todo", dueDate: "2026-12-04" }, today)).toBe(true);
    expect(isLate({ status: "returned", dueDate: "2026-12-06" }, today)).toBe(true);
  });

  it("n'est pas en retard si la mission est due aujourd'hui", () => {
    expect(isLate({ status: "todo", dueDate: today }, today)).toBe(false);
  });

  it("n'est pas en retard si l'échéance est dans le futur ou absente", () => {
    expect(isLate({ status: "todo", dueDate: "2026-12-08" }, today)).toBe(false);
    expect(isLate({ status: "todo", dueDate: null }, today)).toBe(false);
  });

  it("n'est jamais en retard si la mission est terminée", () => {
    expect(isLate({ status: "done", dueDate: "2026-12-01" }, today)).toBe(false);
  });

  it("compte les jours ouvrés de retard", () => {
    expect(lateWorkingDays({ status: "todo", dueDate: "2026-12-04" }, today)).toBe(1);
    expect(lateWorkingDays({ status: "todo", dueDate: today }, today)).toBe(0);
    expect(lateWorkingDays({ status: "done", dueDate: "2026-12-01" }, today)).toBe(0);
    expect(lateWorkingDays({ status: "todo", dueDate: null }, today)).toBe(0);
  });
});

describe("Statut d'affichage d'une mission", () => {
  it("renvoie « done » pour une mission terminée, même après l'échéance", () => {
    expect(
      missionDisplayStatus({ status: "done", dueDate: "2026-12-01" }, { stageIsCurrent: true, today }),
    ).toBe("done");
  });

  it("renvoie « submitted » pour un livrable déposé en attente", () => {
    expect(
      missionDisplayStatus({ status: "submitted", dueDate: "2026-12-01" }, { stageIsCurrent: true, today }),
    ).toBe("submitted");
  });

  it("renvoie « returned » pour un livrable à reprendre", () => {
    expect(
      missionDisplayStatus({ status: "returned", dueDate: "2026-12-01" }, { stageIsCurrent: false, today }),
    ).toBe("returned");
  });

  it("renvoie « late » quand l'échéance est dépassée", () => {
    expect(
      missionDisplayStatus({ status: "todo", dueDate: "2026-12-04" }, { stageIsCurrent: false, today }),
    ).toBe("late");
  });

  it("renvoie « in_progress » quand l'étape est en cours et la mission à temps", () => {
    expect(
      missionDisplayStatus({ status: "todo", dueDate: today }, { stageIsCurrent: true, today }),
    ).toBe("in_progress");
  });

  it("renvoie « todo » quand l'étape est à venir et la mission à temps", () => {
    expect(
      missionDisplayStatus({ status: "todo", dueDate: "2026-12-10" }, { stageIsCurrent: false, today }),
    ).toBe("todo");
  });
});

describe("Règles d'action sur une mission", () => {
  it("autorise l'auto-validation uniquement pour les missions « self » non terminées", () => {
    expect(canSelfComplete({ validationType: "self", status: "todo" })).toBe(true);
    expect(canSelfComplete({ validationType: "self", status: "returned" })).toBe(true);
    expect(canSelfComplete({ validationType: "self", status: "done" })).toBe(false);
    expect(canSelfComplete({ validationType: "manager", status: "todo" })).toBe(false);
  });

  it("autorise le dépôt de livrable pour les missions « manager » aux statuts « todo » ou « returned »", () => {
    expect(canSubmitDeliverable({ validationType: "manager", status: "todo" })).toBe(true);
    expect(canSubmitDeliverable({ validationType: "manager", status: "returned" })).toBe(true);
    expect(canSubmitDeliverable({ validationType: "manager", status: "submitted" })).toBe(false);
    expect(canSubmitDeliverable({ validationType: "manager", status: "done" })).toBe(false);
    expect(canSubmitDeliverable({ validationType: "self", status: "todo" })).toBe(false);
  });

  it("autorise la relecture manager uniquement au statut « submitted »", () => {
    expect(canReview({ status: "submitted" })).toBe(true);
    expect(canReview({ status: "todo" })).toBe(false);
    expect(canReview({ status: "returned" })).toBe(false);
    expect(canReview({ status: "done" })).toBe(false);
  });
});

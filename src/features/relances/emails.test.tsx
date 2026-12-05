import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ManagerAlertEmail } from "./emails/ManagerAlertEmail";
import { OnboardeeReminderEmail } from "./emails/OnboardeeReminderEmail";

afterEach(cleanup);

describe("OnboardeeReminderEmail", () => {
  it("liste les missions en retard et nomme l'étape à boucler", () => {
    render(
      <OnboardeeReminderEmail
        firstName="Amina"
        missionTitles={["Atelier roadmap avec les Sales", "Rédiger ta première spec"]}
        remainingInStage={2}
        stageTitle="Autonomie"
        missionUrl="http://localhost:3000/missions/m1"
      />,
    );
    expect(screen.getByText("Courage Amina, tu y es presque !")).toBeInTheDocument();
    expect(screen.getByText("« Atelier roadmap avec les Sales »")).toBeInTheDocument();
    expect(screen.getByText(/Il te reste 2 missions pour boucler l'étape « Autonomie »/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Reprendre ma mission" })).toHaveAttribute("href", "http://localhost:3000/missions/m1");
  });
});

describe("ManagerAlertEmail", () => {
  it("donne le retard et le lien vers la fiche", () => {
    render(
      <ManagerAlertEmail
        managerFirstName="Claire"
        onboardeeName="Amina Diallo"
        missionTitle="Atelier roadmap avec les Sales"
        lateWorkingDays={5}
        ficheUrl="http://localhost:3000/manager/onboardes/onb-amina"
      />,
    );
    expect(screen.getByText(/a 5 jours ouvrés de retard/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voir la fiche" })).toHaveAttribute("href", "http://localhost:3000/manager/onboardes/onb-amina");
  });
});

import { render } from "@react-email/components";
import { describe, expect, it } from "vitest";

import { InvitationEmail, invitationSubject } from "./InvitationEmail";

describe("InvitationEmail", () => {
  it("génère l'objet attendu avec le prénom du manager", () => {
    expect(invitationSubject("Claire Petit")).toBe(
      "Claire t'invite à démarrer ton intégration chez Nébula",
    );
  });

  it("rend le contenu fidèle à la planche avec CV et lien d'invitation", async () => {
    const html = await render(
      <InvitationEmail
        onboardeeFirstName="Camille"
        managerName="Claire Petit"
        managerRole="responsable Produit"
        teamName="Produit"
        jobTitle="Développeuse full-stack"
        arrivalDate="2026-12-08"
        hasCv
        invitationUrl="http://localhost:3000/connexion?invite=onb-123"
      />,
    );

    expect(html).toContain("Bienvenue Camille, ton parcours t&#x27;attend.");
    expect(html).toContain("Claire Petit");
    expect(html).toContain("Développeuse full-stack");
    expect(html).toContain("Ton profil sera prérempli à partir de ton CV");
    expect(html).toContain("Me connecter avec mon compte pro");
    expect(html).toContain("http://localhost:3000/connexion?invite=onb-123");
    expect(html).toContain("valable 7 jours");
    expect(html).toContain("bado-accueil.png");
  });

  it("omet la mention du CV quand aucun CV n'est joint", async () => {
    const html = await render(
      <InvitationEmail
        onboardeeFirstName="Camille"
        managerName="Claire Petit"
        teamName="Produit"
        jobTitle="Développeuse full-stack"
        arrivalDate="2026-12-08"
        hasCv={false}
        invitationUrl="http://localhost:3000/connexion?invite=onb-123"
      />,
    );

    expect(html).not.toContain("prérempli à partir de ton CV");
  });
});

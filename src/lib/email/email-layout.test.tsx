import { render } from "@react-email/components";
import { describe, expect, it, vi } from "vitest";

import { badoUrl, EmailButton, EmailLayout } from "./email-layout";

describe("EmailLayout", () => {
  it("affiche le titre, le contenu, le logo Bado en URL absolue et le pied de page", async () => {
    vi.stubEnv("APP_URL", "https://vibeboarding.example/");

    const html = await render(
      <EmailLayout preview="Ton parcours t'attend" heading="Bienvenue Camille">
        <p>Claire Petit a créé ton compte.</p>
      </EmailLayout>,
    );

    expect(html).toContain("Bienvenue Camille");
    expect(html).toContain("Claire Petit a créé ton compte.");
    expect(html).toContain("Ton parcours t&#x27;attend");
    expect(html).toContain('src="https://vibeboarding.example/bado/email/bado-logo.png"');
    expect(html).toContain("VibeBoarding pour Nébula");
  });

  it("affiche l'illustration de Bado demandée", async () => {
    vi.stubEnv("APP_URL", "http://localhost:3000");

    const html = await render(
      <EmailLayout heading="Bravo" bado="bravo">
        <p>Mission validée.</p>
      </EmailLayout>,
    );

    expect(html).toContain('src="http://localhost:3000/bado/email/bado-bravo.png"');
  });

  it("n'affiche pas d'illustration par défaut", async () => {
    const html = await render(
      <EmailLayout heading="Relance">
        <p>Texte</p>
      </EmailLayout>,
    );

    expect(html).not.toContain("bado-accueil.png");
    expect(html).not.toContain("bado-bravo.png");
  });
});

describe("EmailButton", () => {
  it("rend un lien vers l'URL donnée", async () => {
    const html = await render(<EmailButton href="https://app/connexion">Démarrer</EmailButton>);

    expect(html).toContain('href="https://app/connexion"');
    expect(html).toContain("Démarrer");
  });
});

describe("badoUrl", () => {
  it("utilise localhost quand APP_URL est absente", () => {
    vi.stubEnv("APP_URL", "");

    expect(badoUrl("logo")).toBe("http://localhost:3000/bado/email/bado-logo.png");
  });
});

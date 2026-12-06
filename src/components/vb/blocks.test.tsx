import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { KpiTile } from "./kpi-tile";
import { PageHeader } from "./page-header";
import { PersonCard } from "./person-card";
import { SectionCard } from "./section-card";
import { TagChip } from "./tag-chip";

afterEach(cleanup);

describe("PageHeader", () => {
  it("affiche le sur-titre, le titre de la page, le sous-titre et les actions", () => {
    render(
      <PageHeader eyebrow="Jour 4" title="Bonjour Michel" subtitle="Équipe Produit" actions={<button>Visite</button>} />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Bonjour Michel" })).toBeInTheDocument();
    expect(screen.getByText("Jour 4")).toBeInTheDocument();
    expect(screen.getByText("Équipe Produit")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Visite" })).toBeInTheDocument();
  });
});

describe("SectionCard", () => {
  it("nomme la section par son titre", () => {
    render(
      <SectionCard title="Agenda" action={<a href="/agenda">Tout voir</a>}>
        Contenu
      </SectionCard>,
    );
    expect(screen.getByRole("region", { name: "Agenda" })).toHaveTextContent("Contenu");
    expect(screen.getByRole("heading", { level: 2, name: "Agenda" })).toBeInTheDocument();
  });
});

describe("KpiTile", () => {
  it("affiche le libellé, la valeur et le total", () => {
    render(<KpiTile label="Missions terminées" value={23} suffix="/ 41" tone="done" />);
    const tile = screen.getByText("Missions terminées").parentElement;
    expect(tile).toHaveTextContent("23/ 41");
    expect(tile).toHaveAttribute("data-tone", "done");
  });
});

describe("PersonCard", () => {
  it("affiche le nom, le rôle et la mention", () => {
    render(<PersonCard name="Claire Petit" role="Resp. Produit" note="ta manager" variant="outline" />);
    expect(screen.getByText("Claire Petit")).toBeInTheDocument();
    expect(screen.getByText("Resp. Produit · ta manager")).toBeInTheDocument();
  });

  it("peut afficher l'avatar d'initiales", () => {
    render(<PersonCard name="Camille Laurent" role="IT et Ops" avatar />);
    expect(screen.getByRole("img", { name: "Camille Laurent" })).toHaveTextContent("CL");
  });
});

describe("TagChip", () => {
  it("affiche son libellé avec une pastille facultative", () => {
    const { container } = render(
      <TagChip tone="success" dot>
        Google Calendar
      </TagChip>,
    );
    expect(screen.getByText("Google Calendar")).toBeInTheDocument();
    expect(container.querySelector("[data-tone='success'] [aria-hidden='true']")).not.toBeNull();
  });
});

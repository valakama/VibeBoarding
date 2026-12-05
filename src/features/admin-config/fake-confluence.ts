import type { SourceItemKind } from "@/db/schema";

export type FakeItem = { kind: SourceItemKind; title: string; content?: string; children?: FakeItem[] };

/** Contenu factice importé quand l'admin « connecte » Confluence (pas de vraie intégration). */
export const FAKE_CONFLUENCE_ITEMS: FakeItem[] = [
  {
    kind: "space",
    title: "Ingénierie",
    children: [
      {
        kind: "page",
        title: "Conventions d'API",
        content: "Les routes d'API sont en REST, versionnées sous /v1. Les erreurs renvoient un code et un message en français.",
      },
      {
        kind: "page",
        title: "Gestion des incidents",
        content: "Un incident est déclaré dans #ops. La personne d'astreinte coordonne, puis rédige le post-mortem sous 48 h.",
      },
      {
        kind: "page",
        title: "Revue de code",
        content: "Toute pull request est relue par une autre personne. On commente le code, jamais la personne.",
      },
    ],
  },
  {
    kind: "space",
    title: "Direction",
    children: [
      {
        kind: "page",
        title: "Budget annuel",
        content: "Document confidentiel : budget prévisionnel par équipe.",
      },
    ],
  },
];

/** Espaces sensibles décochés par défaut à la connexion. */
export const FAKE_CONFLUENCE_DISABLED = new Set(["Direction"]);

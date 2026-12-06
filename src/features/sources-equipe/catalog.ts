import type { SourceItemKind, SourceProvider } from "@/db/schema";
import { buildSourceTree, type SourceItemRow, type SourceTreeNode } from "@/features/admin-config/sources";

export type CatalogItem = {
  kind: SourceItemKind;
  title: string;
  content?: string;
  enabledByDefault?: boolean;
  children?: CatalogItem[];
};

export type TeamSourceCatalogEntry = {
  key: string;
  provider: SourceProvider;
  title: string;
  description: string;
  items: CatalogItem[];
};

function slugifyTeam(teamName: string): string {
  return teamName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function buildProduitFrontEntry(): TeamSourceCatalogEntry {
  return {
    key: "slack-produit-front",
    provider: "slack",
    title: "#produit-front",
    description: "Canal Slack front-end : conventions React, revues UI et annonces design system.",
    items: [
      {
        kind: "channel",
        title: "#produit-front",
        children: [
          {
            kind: "message",
            title: "Conventions composants et design system",
            content:
              "Tous les composants partagés vivent dans src/components/vb/. Aucune couleur en dur : utiliser uniquement les jetons de palette.",
          },
          {
            kind: "message",
            title: "Check-list de revue PR front",
            content:
              "Vérifier l'accessibilité clavier, l'état vide, le responsive mobile et ajouter une capture d'écran dans la description de PR.",
          },
          {
            kind: "message",
            title: "Synchro hebdo design / front (mardi 11 h)",
            content:
              "Point de 20 minutes pour aligner les maquettes en cours avec Nina et l'équipe produit.",
          },
        ],
      },
    ],
  };
}

function buildTeamNotionEntry(teamName: string, slug: string): TeamSourceCatalogEntry {
  return {
    key: `notion-equipe-${slug}`,
    provider: "notion",
    title: `Espace Notion ${teamName}`,
    description: `Documentation interne de l'équipe ${teamName} : rituels, roadmap et bonnes pratiques.`,
    items: [
      {
        kind: "space",
        title: `Équipe ${teamName}`,
        children: [
          {
            kind: "page",
            title: `Rituels de l'équipe ${teamName}`,
            content: `Planning hebdomadaire, rétrospective de fin de sprint et démo du vendredi pour l'équipe ${teamName}.`,
          },
          {
            kind: "page",
            title: `Roadmap trimestrielle ${teamName}`,
            content: `Priorités du trimestre, livrables clés et indicateurs suivis par l'équipe ${teamName}.`,
          },
          {
            kind: "page",
            title: "Notes managériales (privé)",
            content: "Notes internes réservées aux points managériaux.",
            enabledByDefault: false,
          },
        ],
      },
    ],
  };
}

function buildTeamSlackEntry(teamName: string, slug: string): TeamSourceCatalogEntry {
  return {
    key: `slack-equipe-${slug}`,
    provider: "slack",
    title: `#equipe-${slug}`,
    description: `Canal Slack quotidien de l'équipe ${teamName} : entraide, décisions rapides et veilles.`,
    items: [
      {
        kind: "channel",
        title: `#equipe-${slug}`,
        children: [
          {
            kind: "message",
            title: `Bienvenue dans l'équipe ${teamName}`,
            content: `Message épinglé : où poser ses questions, qui contacter et comment partager ses avancées dans #equipe-${slug}.`,
          },
          {
            kind: "message",
            title: "Récap des décisions du sprint",
            content: "Les décisions importantes discutées sur Slack sont systématiquement reportées dans Notion.",
          },
        ],
      },
    ],
  };
}

function buildTeamDriveEntry(teamName: string, slug: string): TeamSourceCatalogEntry {
  return {
    key: `drive-equipe-${slug}`,
    provider: "drive",
    title: `Drive ${teamName}`,
    description: `Dossier partagé de l'équipe ${teamName} : modèles, présentations et supports d'atelier.`,
    items: [
      {
        kind: "folder",
        title: `Ressources ${teamName}`,
        children: [
          {
            kind: "file",
            title: `Kit de démarrage ${teamName}.pdf`,
            content: `Guide pratique des outils et liens utiles pour bien démarrer dans l'équipe ${teamName}.`,
          },
          {
            kind: "file",
            title: "Modèle de compte-rendu d'atelier.docx",
            content: "Trame standard utilisée pour documenter les ateliers d'équipe.",
          },
        ],
      },
    ],
  };
}

/** Catalogue simulé de sources propres à une équipe, prêt à être connecté en un clic. */
export function catalogForTeam(teamName: string): TeamSourceCatalogEntry[] {
  const slug = slugifyTeam(teamName) || "equipe";
  const entries: TeamSourceCatalogEntry[] = [];
  if (slug === "produit") {
    entries.push(buildProduitFrontEntry());
  }
  entries.push(
    buildTeamNotionEntry(teamName, slug),
    buildTeamSlackEntry(teamName, slug),
    buildTeamDriveEntry(teamName, slug),
  );
  return entries;
}

export function findCatalogEntry(teamName: string, key: string): TeamSourceCatalogEntry | undefined {
  return catalogForTeam(teamName).find((entry) => entry.key === key);
}

export function isCatalogEntryAdded(
  entry: Pick<TeamSourceCatalogEntry, "title">,
  connections: readonly { summary: string | null }[],
): boolean {
  return connections.some((c) => c.summary === entry.title);
}

function flattenReadable(nodes: readonly SourceTreeNode[]): SourceTreeNode[] {
  const result: SourceTreeNode[] = [];
  for (const node of nodes) {
    if (node.readable) result.push(node);
    result.push(...flattenReadable(node.children));
  }
  return result;
}

/** Filtre les éléments de sources d'équipe visibles par l'IA pour un onboardé donné. */
export function filterReadableTeamItems(
  connections: readonly {
    teamId: string | null;
    status: "connected" | "disconnected";
    items: readonly SourceItemRow[];
  }[],
  onboardingTeamId: string | null,
): SourceTreeNode[] {
  if (!onboardingTeamId) return [];
  return connections
    .filter((c) => c.status === "connected" && c.teamId === onboardingTeamId)
    .flatMap((c) => flattenReadable(buildSourceTree(c.items)));
}

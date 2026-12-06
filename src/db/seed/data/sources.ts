// Sources simulées (pas de vraie intégration) : contenus courts, crédibles, en français.

import { lines, NOTION_PAGES } from "./notion-pages";

export type SourceItemSeed = {
  key: string;
  kind: "space" | "channel" | "folder" | "page" | "message" | "file";
  title: string;
  content?: string;
  isReference?: boolean;
  /** Faux pour les éléments sensibles. */
  enabledForAi?: boolean;
  children?: SourceItemSeed[];
};

export type ConnectionSeed = {
  provider: "notion" | "slack" | "drive" | "calendar" | "confluence";
  connected: boolean;
  summary: string;
  baseUrl: string;
  items: SourceItemSeed[];
};

const message = (key: string, title: string, content: string): SourceItemSeed => ({
  key,
  kind: "message",
  title,
  content,
});

const channel = (
  key: string,
  title: string,
  content: string,
  children: SourceItemSeed[] = [],
): SourceItemSeed => ({ key, kind: "channel", title, content, children, enabledForAi: true });

const SLACK_CHANNELS: SourceItemSeed[] = [
  channel("slack-general", "#general", "Annonces générales de l'entreprise.", [
    message("slack-general-bienvenue", "Message épinglé : bienvenue", lines(
      "Bienvenue chez Nébula ! Présente-toi ici en quelques lignes.",
      "Le petit-déjeuner d'équipe a lieu le premier lundi du mois.",
    )),
  ]),
  channel("slack-produit", "#produit", "Discussions de l'équipe Produit, démos et priorités.", [
    message("slack-produit-demo", "Message épinglé : démo de sprint", lines(
      "La démo de sprint a lieu un vendredi sur deux à 16 h dans l'open space.",
      "Chaque nouvel arrivant présente sa première contribution en 5 minutes.",
    )),
    message("slack-produit-priorites", "Message épinglé : priorités du trimestre", lines(
      "1. v2 du tableau de bord. 2. Alertes personnalisées. 3. Export PDF.",
      "Les détails sont dans Notion, page « Présentation du produit Nébula ».",
    )),
  ]),
  channel("slack-it-support", "#it-support", "Demandes d'accès, de matériel et problèmes techniques.", [
    message("slack-it-acces", "Message épinglé : demander un accès", lines(
      "Pour un accès : précise l'outil, ton équipe et ton manager.",
      "Karim Haddad ou Mehdi Amrani traitent les demandes sous 24 h.",
    )),
  ]),
  channel("slack-releases", "#releases", "Annonces des mises en production."),
  channel("slack-design", "#design", "Maquettes, retours UI et design system."),
  channel("slack-data", "#data", "Questions sur les données et les tableaux de bord."),
  channel("slack-sales", "#sales", "Vie commerciale, signatures et démos clients."),
  channel("slack-ops", "#ops", "Locaux, achats et organisation."),
  channel("slack-marketing", "#marketing", "Campagnes, contenus et lancements."),
  channel("slack-annonces-rh", "#annonces-rh", "Informations RH : paie, mutuelle, congés.", [
    message("slack-rh-mutuelle", "Message épinglé : mutuelle", lines(
      "L'adhésion à la mutuelle se fait dans le mois suivant l'arrivée.",
      "Le formulaire est dans Drive, dossier RH.",
    )),
  ]),
  channel("slack-random", "#random", "Discussions libres, photos et bons plans."),
  { ...channel("slack-direction", "#direction", "Échanges du comité de direction (confidentiel)."), enabledForAi: false },
];

const file = (key: string, title: string, content: string, enabledForAi = true): SourceItemSeed => ({
  key,
  kind: "file",
  title,
  content,
  enabledForAi,
});

const DRIVE_FOLDERS: SourceItemSeed[] = [
  {
    key: "drive-rh",
    kind: "folder",
    title: "RH",
    children: [
      file("drive-dossier-rh", "Dossier RH", lines(
        "Documents à fournir : pièce d'identité, RIB, attestation de sécurité sociale.",
        "Formulaire d'adhésion à la mutuelle à signer.",
        "À renvoyer à Laura Nguyen avant la fin de la première semaine.",
      )),
      file("drive-guide-rh", "Guide RH 2026", lines(
        "Temps de travail, télétravail (2 jours par semaine), congés et RTT.",
        "Entretien annuel en janvier, point d'étape à 3 mois.",
        "Le guide complet fait 20 pages ; l'essentiel tient dans Notion.",
      )),
    ],
  },
  {
    key: "drive-contrats",
    kind: "folder",
    title: "Contrats types",
    children: [
      file("drive-contrat-client", "Contrat client standard", lines(
        "Modèle de contrat d'abonnement annuel.",
        "Toute remise supérieure à 15 % est validée par Marc Leroy.",
      )),
      file(
        "drive-grille-salaires",
        "Grille des salaires",
        "Grille confidentielle des rémunérations par niveau.",
        false,
      ),
    ],
  },
  {
    key: "drive-plannings",
    kind: "folder",
    title: "Plannings",
    children: [
      file("drive-sprints", "Calendrier des sprints", lines(
        "Sprints de deux semaines, du lundi au vendredi de la semaine suivante.",
        "Démo le dernier vendredi, release le mardi suivant.",
      )),
      file("drive-astreintes", "Planning des astreintes", lines(
        "Une personne d'astreinte par semaine dans l'équipe Produit.",
        "Les nouveaux arrivants n'entrent dans le planning qu'au mois 3.",
      )),
    ],
  },
];

export const CONNECTIONS: ConnectionSeed[] = [
  {
    provider: "notion",
    connected: true,
    summary: "Wiki de Nébula : process, guides et pages de référence.",
    baseUrl: "https://www.notion.so/nebula",
    items: [{ key: "notion-space", kind: "space", title: "Nébula", children: NOTION_PAGES }],
  },
  {
    provider: "slack",
    connected: true,
    summary: "12 canaux publics et leurs messages épinglés.",
    baseUrl: "https://nebula.slack.com/archives",
    items: SLACK_CHANNELS,
  },
  {
    provider: "drive",
    connected: true,
    summary: "3 dossiers partagés : RH, Contrats types, Plannings.",
    baseUrl: "https://drive.google.com/drive/folders",
    items: DRIVE_FOLDERS,
  },
  {
    provider: "calendar",
    connected: true,
    summary: "Événements liés aux missions des onboardés.",
    baseUrl: "https://calendar.google.com",
    items: [],
  },
  {
    provider: "confluence",
    connected: false,
    summary: "Non connecté.",
    baseUrl: "https://nebula.atlassian.net/wiki",
    items: [],
  },
];

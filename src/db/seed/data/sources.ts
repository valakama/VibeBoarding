// Sources simulées (pas de vraie intégration) : contenus courts, crédibles, en français.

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

const lines = (...l: string[]) => l.join("\n");

const NOTION_PAGES: SourceItemSeed[] = [
  {
    key: "notion-setup-dev",
    kind: "page",
    title: "Setup poste dev",
    isReference: true,
    content: lines(
      "Installer Node 22, pnpm et Docker Desktop.",
      "Cloner le dépôt `nebula-app` depuis GitHub (accès donné par Karim Haddad).",
      "Copier `.env.example` en `.env` et demander les secrets dans #it-support.",
      "Lancer `pnpm install` puis `pnpm dev` : l'app tourne sur http://localhost:3000.",
      "Installer les extensions ESLint et Prettier dans l'éditeur.",
      "En cas de blocage, poster dans #it-support avec la commande et l'erreur.",
    ),
  },
  {
    key: "notion-charte-front",
    kind: "page",
    title: "Charte front",
    isReference: true,
    content: lines(
      "Composants React en TypeScript strict, un composant par fichier.",
      "Styles avec Tailwind ; pas de CSS global hors du design system.",
      "Les composants partagés vivent dans `components/ui` et sont documentés dans Storybook.",
      "Accessibilité : chaque élément interactif est utilisable au clavier.",
      "Les textes affichés sont en français, sans jargon technique.",
      "Toute nouvelle page a une capture dans la pull request.",
    ),
  },
  {
    key: "notion-contribution",
    kind: "page",
    title: "Guide de contribution",
    isReference: true,
    content: lines(
      "Prendre un ticket « good first issue » dans le tableau GitHub du sprint.",
      "Créer une branche `prenom/numero-sujet` depuis `main`.",
      "Écrire les tests avant d'ouvrir la pull request.",
      "La pull request est relue par une autre personne de l'équipe.",
      "Fusion en squash une fois la CI verte et la revue approuvée.",
    ),
  },
  {
    key: "notion-release",
    kind: "page",
    title: "Process de release",
    isReference: true,
    content: lines(
      "Nébula livre toutes les deux semaines, le mardi suivant la démo de sprint.",
      "Le gel du code a lieu le lundi à midi ; seuls les correctifs passent ensuite.",
      "Bastien Henry prépare la release et l'annonce dans #releases.",
      "Les notes de version sont rédigées par le product manager du sujet.",
      "En cas d'incident, retour arrière immédiat puis post-mortem sous 48 h.",
    ),
  },
  {
    key: "notion-conges",
    kind: "page",
    title: "Absences et congés",
    isReference: true,
    content: lines(
      "Les congés se posent dans l'outil RH au moins deux semaines à l'avance.",
      "Ta manager les valide ; Laura Nguyen (RH) répond aux questions.",
      "Les jours de RTT sont crédités au début de chaque mois.",
      "En cas d'arrêt maladie, envoyer l'arrêt à rh@nebula.example sous 48 h.",
    ),
  },
  {
    key: "notion-acces",
    kind: "page",
    title: "Accès et outils",
    isReference: true,
    content: lines(
      "Les accès GitHub, Figma et HubSpot se demandent à l'équipe IT dans #it-support.",
      "Compte environ 24 h pour l'ouverture des accès.",
      "Le compte Google est créé avant ton arrivée ; le mot de passe arrive par SMS.",
      "Le VPN est obligatoire pour accéder aux outils internes hors du bureau.",
    ),
  },
  {
    key: "notion-produit",
    kind: "page",
    title: "Présentation du produit Nébula",
    content: lines(
      "Nébula aide les PME à piloter leur activité grâce à des tableaux de bord simples.",
      "Trois modules : Ventes, Finances et Équipes.",
      "Nos clients sont surtout des PME de 20 à 200 salariés, en France et en Belgique.",
      "La v2 du tableau de bord est la priorité de l'équipe Produit ce trimestre.",
    ),
  },
  {
    key: "notion-clients",
    kind: "page",
    title: "Nos clients et leurs besoins",
    content: lines(
      "Les clients veulent voir leurs chiffres clés en moins de 30 secondes.",
      "Les retours clients sont centralisés dans la base Notion « Retours ».",
      "Les 10 derniers retours sont relus chaque lundi en réunion produit.",
      "Les demandes les plus fréquentes : export PDF, alertes, accès mobile.",
    ),
  },
  {
    key: "notion-architecture",
    kind: "page",
    title: "Architecture technique",
    content: lines(
      "Application Next.js, API Node.js et base PostgreSQL.",
      "Hébergement sur des conteneurs Docker, déployés par la CI.",
      "Les données clients sont isolées par organisation.",
      "Yanis Roux est le référent back-end, Alexandre Roy le tech lead.",
    ),
  },
  {
    key: "notion-rituels",
    kind: "page",
    title: "Rituels d'équipe",
    content: lines(
      "Point d'équipe Produit le lundi à 9 h 30.",
      "Démo de sprint un vendredi sur deux à 16 h, ouverte à toute l'entreprise.",
      "Rétrospective après chaque démo.",
      "1:1 avec ta manager toutes les deux semaines.",
    ),
  },
  {
    key: "notion-securite",
    kind: "page",
    title: "Sécurité et bonnes pratiques",
    isReference: true,
    content: lines(
      "Double authentification obligatoire sur Google, GitHub et Slack.",
      "Ne jamais partager de secret dans Slack : utiliser le coffre 1Password.",
      "Verrouiller son poste dès qu'on s'absente.",
      "Signaler tout e-mail suspect dans #it-support.",
    ),
  },
  {
    key: "notion-design-system",
    kind: "page",
    title: "Design system",
    content: lines(
      "Les maquettes sont dans Figma, fichier « Nébula DS ».",
      "Sarah Benali est la référente design.",
      "Couleur principale : prune ; typographie : Inter.",
      "Tout nouveau composant est validé avec Sarah avant d'être codé.",
    ),
  },
  {
    key: "notion-salles",
    kind: "page",
    title: "Réserver une salle",
    content: lines(
      "Les salles (Orion, Andromède, Véga) se réservent dans Google Calendar.",
      "Ajouter la salle comme invitée de l'événement.",
      "Libérer la salle si la réunion est annulée.",
      "Le wifi invité s'appelle « Nebula-Guest », le code est affiché à l'accueil.",
    ),
  },
  {
    key: "notion-paie",
    kind: "page",
    title: "Paie et notes de frais",
    content: lines(
      "La paie tombe le dernier jour ouvré du mois.",
      "Les notes de frais se déclarent dans l'outil de dépenses avant le 25.",
      "Hélène Caron (comptabilité) répond aux questions.",
      "Le forfait mobilité couvre 50 % de l'abonnement de transport.",
    ),
  },
  {
    key: "notion-onboarding-data",
    kind: "page",
    title: "Prise en main de l'entrepôt de données",
    content: lines(
      "L'entrepôt est sur BigQuery, modélisé avec dbt.",
      "Les modèles sont documentés dans le dépôt `nebula-data`.",
      "Demander l'accès lecture à Élodie Garnier.",
      "Les tableaux de bord internes sont sur Metabase.",
    ),
  },
];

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
  enabledForAi = true,
): SourceItemSeed => ({ key, kind: "channel", title, content, children, enabledForAi });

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
  channel(
    "slack-direction",
    "#direction",
    "Échanges du comité de direction (confidentiel).",
    [],
    false,
  ),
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

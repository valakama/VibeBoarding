// Pages du wiki Notion simulé.
import type { SourceItemSeed } from "./sources";

export const lines = (...l: string[]) => l.join("\n");

export const NOTION_PAGES: SourceItemSeed[] = [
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

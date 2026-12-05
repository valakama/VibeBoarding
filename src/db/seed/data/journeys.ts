// Modèles d'étapes et de missions des parcours (planches Main et AdminConfig).
import type { TeamName } from "./org";

export type Period =
  | "before_arrival"
  | "week_1"
  | "weeks_2_3"
  | "month_2"
  | "month_3";

export const STAGES: Record<Period, { title: string; objective: string }> = {
  before_arrival: {
    title: "Préparer ton arrivée",
    objective: "Compléter son profil, recevoir son matériel et ses accès",
  },
  week_1: {
    title: "Découvrir Nébula",
    objective: "Comprendre le produit et ses clients, rencontrer l'équipe",
  },
  weeks_2_3: {
    title: "Première contribution",
    objective: "Livrer une première tâche de son métier et la présenter",
  },
  month_2: {
    title: "Autonomie",
    objective: "Porter un sujet de bout en bout",
  },
  month_3: {
    title: "Bilan et responsabilités",
    objective: "Faire le bilan avec son manager et prendre un sujet en main",
  },
};

/** Jours après l'arrivée où tombent les échéances de chaque période (min, max). */
export const PERIOD_DUE_DAYS: Record<Period, [number, number]> = {
  before_arrival: [-3, -1],
  week_1: [1, 4],
  weeks_2_3: [8, 18],
  month_2: [30, 55],
  month_3: [60, 85],
};

export type MissionSeed = {
  period: Period;
  title: string;
  description: string;
  why: string;
  kind: "personal" | "team";
  validation: "self" | "manager";
  /** Clé d'un élément de source (data/sources.ts). */
  source?: string;
  /** Clé de la personne référente (data/org.ts). */
  referent?: string;
  tag: "Culture" | "Outils" | "Équipe" | "Technique";
  /** Index de l'objectif d'équipe (TEAM_OBJECTIVES) pour les missions d'équipe. */
  objective?: number;
};

const m = (
  period: Period,
  title: string,
  description: string,
  why: string,
  opts: Partial<Omit<MissionSeed, "period" | "title" | "description" | "why">> = {},
): MissionSeed => ({
  period,
  title,
  description,
  why,
  kind: "personal",
  validation: "self",
  tag: "Culture",
  ...opts,
});

/** Missions communes à toutes les équipes, dans l'ordre du parcours. */
export const COMMON_MISSIONS: MissionSeed[] = [
  m("before_arrival", "Compléter ton profil", "Vérifie et complète le profil prérempli à partir de ton CV.", "Ton parcours est généré à partir de ton profil.", { tag: "Outils" }),
  m("before_arrival", "Lire la présentation du produit Nébula", "Parcours la page Notion qui présente le produit et ses modules.", "Tu arriveras en sachant ce que font nos clients avec Nébula.", { source: "notion-produit" }),
  m("week_1", "Configurer tes accès aux outils", "Demande tes accès GitHub, Figma et HubSpot dans #it-support.", "Sans accès, impossible d'avancer sur tes premières missions.", { source: "notion-acces", referent: "karim", tag: "Outils" }),
  m("week_1", "Compléter ton dossier RH et ta mutuelle", "Renvoie les documents du dossier RH à Laura.", "Ta mutuelle et ta paie en dépendent.", { source: "drive-dossier-rh", referent: "laura" }),
  m("week_1", "Suivre la formation sécurité", "Active la double authentification et installe 1Password.", "La sécurité des données clients est l'affaire de tous.", { source: "notion-securite", tag: "Outils" }),
  m("week_1", "Rencontrer chaque membre de ton équipe", "Prends un café de 20 minutes avec chaque personne de ton équipe.", "Savoir qui fait quoi t'évitera de chercher seul.", { kind: "team", tag: "Équipe", objective: 2 }),
];

export const COMMON_LATE_MISSIONS: MissionSeed[] = [
  m("month_2", "Faire le bilan avec ton manager", "Prépare trois réussites et deux difficultés pour ton point d'étape.", "C'est le moment d'ajuster la suite de ton parcours.", { validation: "manager", tag: "Équipe" }),
  m("month_3", "Porter un sujet de bout en bout", "Choisis un sujet avec ton manager et mène-le jusqu'à sa livraison.", "C'est la preuve que tu es autonome.", { kind: "team", validation: "manager", tag: "Équipe", objective: 0 }),
];

/** Missions propres à chaque équipe (semaines 2 à 3, mois 2). */
export const TEAM_MISSIONS: Record<TeamName, MissionSeed[]> = {
  Produit: [
    m("weeks_2_3", "Lire la charte d'architecture front-end", "Lis la charte front et note tes questions pour Alexandre.", "Elle évite les allers-retours en revue de code.", { source: "notion-charte-front", referent: "alexandre", tag: "Technique" }),
    m("weeks_2_3", "Lire les 10 derniers retours clients", "Parcours les derniers retours clients dans Notion.", "Les priorités produit viennent de ces retours.", { source: "notion-clients" }),
    m("weeks_2_3", "Corriger un premier ticket « good first issue »", "Choisis un ticket simple et ouvre ta première pull request.", "C'est le meilleur moyen de découvrir le code et la revue.", { kind: "team", validation: "manager", source: "notion-contribution", referent: "yanis", tag: "Technique", objective: 0 }),
    m("weeks_2_3", "Présenter ta contribution à la démo de sprint", "Présente en 5 minutes ce que tu as livré.", "Toute l'entreprise découvre ton travail.", { kind: "team", source: "slack-produit", tag: "Équipe", objective: 1 }),
    m("month_2", "Atelier roadmap avec les Sales", "Participe à l'atelier roadmap et rapporte trois besoins clients.", "Les Sales sont au contact direct des clients.", { kind: "team", validation: "manager", referent: "marc", tag: "Équipe", objective: 2 }),
    m("month_2", "Suivre une release de bout en bout", "Accompagne Bastien pendant une release, du gel du code à l'annonce.", "Tu pourras ensuite livrer en autonomie.", { kind: "team", source: "notion-release", referent: "bastien", tag: "Technique", objective: 1 }),
    m("month_2", "Rédiger ta première spec", "Rédige la spec d'une petite fonctionnalité de la v2.", "La v2 du tableau de bord est la priorité du trimestre.", { kind: "team", validation: "manager", tag: "Technique", objective: 0 }),
    m("month_3", "Valider un composant avec le design system", "Fais valider un composant par Sarah avant de le coder.", "Le design system garde l'application cohérente.", { source: "notion-design-system", referent: "sarah", tag: "Technique" }),
  ],
  Data: [
    m("weeks_2_3", "Obtenir l'accès à l'entrepôt de données", "Demande l'accès lecture à Élodie et explore les modèles dbt.", "Toutes les analyses partent de l'entrepôt.", { source: "notion-onboarding-data", referent: "elodie", tag: "Outils" }),
    m("weeks_2_3", "Reproduire un tableau de bord existant", "Reconstruis un tableau de bord Metabase à partir des modèles.", "Tu comprendras d'où viennent les chiffres.", { kind: "team", validation: "manager", referent: "sophie", tag: "Technique", objective: 0 }),
    m("month_2", "Documenter un modèle dbt", "Complète la documentation d'un modèle peu documenté.", "La documentation de l'entrepôt est un objectif d'équipe.", { kind: "team", referent: "elsa", tag: "Technique", objective: 1 }),
    m("month_2", "Présenter une analyse à l'équipe", "Présente une analyse de 10 minutes à l'équipe Data.", "Partager ses analyses fait progresser tout le monde.", { kind: "team", validation: "manager", tag: "Équipe" }),
  ],
  Sales: [
    m("weeks_2_3", "Assister à trois démos clients", "Accompagne un account executive sur trois démos.", "Tu verras comment les clients réagissent au produit.", { referent: "victor", tag: "Équipe" }),
    m("weeks_2_3", "Maîtriser le pitch Nébula", "Répète le pitch avec Marc jusqu'à le faire en 3 minutes.", "C'est la base de chaque rendez-vous.", { validation: "manager", referent: "marc", tag: "Culture" }),
    m("month_2", "Préparer ta première démo produit", "Prépare et mène une démo devant l'équipe Sales.", "Maîtriser la démo est un objectif d'équipe.", { kind: "team", validation: "manager", tag: "Équipe", objective: 0 }),
    m("month_2", "Mettre à jour tes comptes dans HubSpot", "Renseigne tes comptes et opportunités dans HubSpot.", "Le pipeline commercial est suivi chaque lundi.", { source: "drive-contrat-client", tag: "Outils" }),
  ],
  Ops: [
    m("weeks_2_3", "Faire le tour des process IT", "Lis les procédures d'accès et de matériel.", "Tu traiteras bientôt ces demandes toi-même.", { source: "notion-acces", referent: "mehdi", tag: "Outils" }),
    m("weeks_2_3", "Traiter tes premiers tickets #it-support", "Prends en charge cinq demandes simples dans #it-support.", "Le support IT est au cœur du rôle de l'équipe.", { kind: "team", validation: "manager", source: "slack-it-support", tag: "Équipe", objective: 1 }),
    m("month_2", "Documenter une procédure récurrente", "Rédige dans Notion une procédure que tu répètes souvent.", "Chaque procédure écrite fait gagner du temps à tous.", { kind: "team", tag: "Outils", objective: 0 }),
    m("month_2", "Préparer l'arrivée d'un nouveau", "Prépare le poste et les accès d'une personne qui arrive.", "Automatiser les arrivées est un objectif d'équipe.", { kind: "team", validation: "manager", referent: "clara", tag: "Équipe", objective: 0 }),
  ],
  Marketing: [
    m("weeks_2_3", "Lire la plateforme de marque", "Lis la plateforme de marque et le ton éditorial.", "Tous nos contenus en découlent.", { referent: "zoe", tag: "Culture" }),
    m("weeks_2_3", "Analyser la dernière campagne", "Analyse les résultats de la dernière campagne avec Louis.", "On apprend de chaque campagne.", { kind: "team", referent: "louis", tag: "Équipe", objective: 0 }),
    m("month_2", "Rédiger un premier article de blog", "Rédige un article sur un cas client.", "Le blog est notre premier canal d'acquisition.", { validation: "manager", referent: "jade", tag: "Équipe" }),
    m("month_2", "Proposer une idée de campagne", "Présente une idée pour la campagne de printemps.", "La campagne de printemps est l'objectif du trimestre.", { kind: "team", validation: "manager", tag: "Équipe", objective: 0 }),
  ],
};

/** Missions jugées « pas utiles » dans l'historique (graphiques admin). */
export const NOT_USEFUL_MISSIONS: MissionSeed[] = [
  m("week_1", "Lire l'historique des comptes rendus de comité", "Parcours les comptes rendus de comité des 12 derniers mois.", "Pour connaître l'histoire des décisions.", { tag: "Culture" }),
  m("week_1", "Regarder les replays des all-hands de l'an dernier", "Regarde les quatre replays des réunions générales.", "Pour comprendre la trajectoire de l'entreprise.", { tag: "Culture" }),
];

/** Parcours complet d'une équipe, dans l'ordre. */
export function journeyFor(team: TeamName): MissionSeed[] {
  return [...COMMON_MISSIONS, ...TEAM_MISSIONS[team], ...COMMON_LATE_MISSIONS];
}

export const POSITIVE_COMMENTS = [
  "Très utile pour démarrer, merci !",
  "Clair et concret.",
  "J'ai gagné beaucoup de temps grâce à cette mission.",
  "Le référent a été super disponible.",
  "Parfait pour comprendre comment on travaille.",
];

export const NEGATIVE_COMMENTS = [
  "Trop long pour la première semaine.",
  "Peu de lien avec mon poste.",
  "Contenu dépassé, à mettre à jour.",
  "J'aurais préféré un résumé.",
];

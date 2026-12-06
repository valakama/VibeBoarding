// Qui est dans quel état au seed : onboardés actifs, parcours terminés, profils.
import type { TeamName } from "./data/org";

/** État voulu pour un onboardé actif. */
export type ActiveSpec = {
  key: string;
  /** Jours calendaires depuis l'arrivée (positif = dans le passé). */
  daysSinceArrival: number;
  /** Nombre total de missions du parcours. */
  total: number;
  /** Missions terminées (prises dans l'ordre du parcours). */
  done: number;
  /** Missions déposées, en attente de validation du manager. */
  submitted?: string[];
  /** Missions en retard : titre (facultatif) et retard en jours ouvrés. */
  late?: { title?: string; businessDays: number }[];
  /** Missions à faire imposées (les autres sont prises dans l'ordre). */
  todo?: string[];
  /** Dernière mission terminée il y a N jours ouvrés (défaut : 1). */
  lastDoneBusinessDaysAgo?: number;
  buddy?: string;
};

export const ACTIVE_SPECS: ActiveSpec[] = [
  {
    key: "amina",
    daysSinceArrival: 11,
    total: 10,
    done: 4,
    submitted: ["Corriger un premier ticket « good first issue »"],
    late: [
      { title: "Atelier roadmap avec les Sales", businessDays: 5 },
      { title: "Lire les 10 derniers retours clients", businessDays: 3 },
      { title: "Rédiger ta première spec", businessDays: 1 },
    ],
  },
  {
    key: "ines",
    daysSinceArrival: 19,
    total: 12,
    done: 7,
    submitted: ["Atelier roadmap avec les Sales"],
    late: [{ businessDays: 2 }],
  },
  {
    key: "thomas",
    daysSinceArrival: 32,
    total: 14,
    done: 13,
    todo: ["Valider un composant avec le design system"],
  },
  {
    key: "hugo",
    daysSinceArrival: 20,
    total: 9,
    done: 2,
    late: [{ businessDays: 3 }, { businessDays: 1 }],
    // Bloqué : aucune mission terminée depuis 6 jours ouvrés.
    lastDoneBusinessDaysAgo: 7,
  },
  { key: "lea", daysSinceArrival: 25, total: 11, done: 4, late: [{ businessDays: 2 }] },
  { key: "julien", daysSinceArrival: 30, total: 11, done: 5, late: [{ businessDays: 1 }] },
  { key: "chloe", daysSinceArrival: 40, total: 12, done: 6, submitted: ["Préparer ta première démo produit"] },
  { key: "theo", daysSinceArrival: 15, total: 10, done: 5 },
  { key: "antoine", daysSinceArrival: 60, total: 12, done: 11 },
  { key: "manon", daysSinceArrival: 45, total: 12, done: 9 },
  { key: "lucas", daysSinceArrival: 38, total: 12, done: 8 },
  { key: "emma", daysSinceArrival: 70, total: 12, done: 10 },
  { key: "nathan", daysSinceArrival: 55, total: 12, done: 9 },
];

/** Parcours terminés : l'historique des graphiques admin. */
export const COMPLETED_KEYS = [
  "sarah", "yanis", "lucie", "alexandre", "mathilde", "bastien",
  "sophie", "quentin", "elsa",
  "victor", "pauline", "adrien",
  "clara", "helene", "mehdi",
  "jade", "louis", "zoe",
];

/** Onboardés pas encore actifs : invité, profil validé, brouillon prêt. */
export const PENDING_KEYS = ["nina", "paul", "sofia"];

export const CITIES = ["Paris", "Lyon", "Nantes", "Lille", "Bordeaux", "Toulouse", "Montreuil"];
export const LEARNING = ["Documentation écrite", "Pair programming", "Vidéos courtes", "Échanges en 1:1", "Exercices pratiques"];
export const SKILLS_BY_TEAM: Record<TeamName, string[]> = {
  Produit: ["React", "TypeScript", "Figma", "Node.js", "PostgreSQL", "Tests automatisés", "Accessibilité"],
  Data: ["SQL", "Python", "dbt", "BigQuery", "Metabase", "Statistiques"],
  Sales: ["Prospection", "Négociation", "HubSpot", "Démo produit", "Relation client"],
  Ops: ["Support IT", "Google Workspace", "Réseau", "Gestion des achats", "Process"],
  Marketing: ["Rédaction", "SEO", "Réseaux sociaux", "Analytics", "Campagnes e-mail"],
};

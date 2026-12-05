// Univers de la maquette : l'entreprise Nébula, ses 5 équipes et son organigramme.

export const COMPANY_NAME = "Nébula";

export const TEAMS = ["Produit", "Data", "Sales", "Ops", "Marketing"] as const;
export type TeamName = (typeof TEAMS)[number];

/** Manager de chaque équipe (clé de personne). */
export const TEAM_MANAGERS: Record<TeamName, string> = {
  Produit: "claire",
  Data: "elodie",
  Sales: "marc",
  Ops: "karim",
  Marketing: "romain",
};

export type PersonSeed = {
  key: string;
  fullName: string;
  jobTitle: string;
  /** `null` = Direction / RH (hors des 5 équipes). */
  team: TeamName | null;
  /** Clé de la personne manager ; `null` pour la CEO. */
  manager: string | null;
  contactTopics?: string[];
};

const p = (
  key: string,
  fullName: string,
  jobTitle: string,
  team: TeamName | null,
  manager: string | null,
  contactTopics: string[] = [],
): PersonSeed => ({ key, fullName, jobTitle, team, manager, contactTopics });

/** Les 42 personnes de l'organigramme. */
export const PEOPLE: PersonSeed[] = [
  // Direction et responsables
  p("jeanne", "Jeanne Morel", "CEO", null, null, ["Vision", "Stratégie"]),
  p("claire", "Claire Petit", "Responsable Produit", "Produit", "jeanne", ["Priorités produit", "Roadmap"]),
  p("marc", "Marc Leroy", "Responsable Sales", "Sales", "jeanne", ["Clients", "Démos commerciales"]),
  p("karim", "Karim Haddad", "Responsable IT et Ops", "Ops", "jeanne", ["Accès", "Matériel"]),
  p("elodie", "Élodie Garnier", "Responsable Data", "Data", "jeanne", ["Tableaux de bord", "Données clients"]),
  p("romain", "Romain Faure", "Responsable Marketing", "Marketing", "jeanne", ["Marque", "Campagnes"]),
  p("laura", "Laura Nguyen", "Responsable RH", null, "jeanne", ["Congés", "Mutuelle", "Paie"]),

  // Équipe Produit
  p("sarah", "Sarah Benali", "Product designer", "Produit", "claire", ["Maquettes", "UI"]),
  p("yanis", "Yanis Roux", "Développeur back-end", "Produit", "claire", ["API", "Base de données"]),
  p("lucie", "Lucie Perrin", "Développeuse front-end", "Produit", "claire", ["Design system", "Accessibilité"]),
  p("alexandre", "Alexandre Roy", "Tech lead", "Produit", "claire", ["Architecture", "Revue de code"]),
  p("mathilde", "Mathilde Colin", "Product manager", "Produit", "claire", ["Specs", "Retours clients"]),
  p("bastien", "Bastien Henry", "Ingénieur DevOps", "Produit", "claire", ["Déploiements", "Releases"]),
  p("michel", "Michel Durand", "Développeur front-end", "Produit", "claire"),
  p("amina", "Amina Diallo", "Product manager", "Produit", "claire"),
  p("ines", "Inès Lambert", "Data analyst", "Produit", "claire"),
  p("thomas", "Thomas Girard", "Développeur back-end", "Produit", "claire"),
  p("nina", "Nina Rousseau", "Product designer", "Produit", "claire"),
  p("paul", "Paul Lefèvre", "Développeur mobile", "Produit", "claire"),
  p("sofia", "Sofia Martins", "QA engineer", "Produit", "claire"),

  // Data
  p("sophie", "Sophie Marchand", "Data engineer", "Data", "elodie", ["Pipelines", "Entrepôt de données"]),
  p("quentin", "Quentin Dupuis", "Data scientist", "Data", "elodie", ["Modèles", "Expérimentations"]),
  p("elsa", "Elsa Brun", "Analytics engineer", "Data", "elodie", ["dbt", "Métriques"]),
  p("manon", "Manon Chevalier", "Data analyst", "Data", "elodie"),
  p("lucas", "Lucas Moreau", "Data engineer", "Data", "elodie"),

  // Sales
  p("victor", "Victor Lemaire", "Account executive", "Sales", "marc", ["Grands comptes"]),
  p("pauline", "Pauline Garcia", "Sales development rep", "Sales", "marc", ["Prospection"]),
  p("adrien", "Adrien Fabre", "Customer success manager", "Sales", "marc", ["Renouvellements", "Onboarding clients"]),
  p("hugo", "Hugo Martin", "Account executive", "Sales", "marc"),
  p("julien", "Julien Bernard", "Sales development rep", "Sales", "marc"),
  p("chloe", "Chloé Dubois", "Customer success manager", "Sales", "marc"),
  p("theo", "Théo Gauthier", "Account executive", "Sales", "marc"),

  // Ops
  p("clara", "Clara Vidal", "Office manager", "Ops", "karim", ["Locaux", "Badges"]),
  p("helene", "Hélène Caron", "Comptable", "Ops", "karim", ["Notes de frais", "Factures"]),
  p("mehdi", "Mehdi Amrani", "Administrateur systèmes", "Ops", "karim", ["Réseau", "VPN"]),
  p("lea", "Léa Fontaine", "Chargée des opérations", "Ops", "karim"),
  p("antoine", "Antoine Mercier", "Technicien support IT", "Ops", "karim"),

  // Marketing
  p("jade", "Jade Morin", "Content manager", "Marketing", "romain", ["Blog", "Réseaux sociaux"]),
  p("louis", "Louis Renard", "Growth marketer", "Marketing", "romain", ["Acquisition", "SEO"]),
  p("zoe", "Zoé Barbier", "Product marketing manager", "Marketing", "romain", ["Lancements", "Messages clés"]),
  p("emma", "Emma Robin", "Chargée de communication", "Marketing", "romain"),
  p("nathan", "Nathan Blanc", "Growth marketer", "Marketing", "romain"),
];

/** E-mail `prenom.nom@nebula.example` (sans accents). */
export function emailOf(fullName: string): string {
  return (
    fullName
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z ]/g, "")
      .trim()
      .replace(/\s+/g, ".") + "@nebula.example"
  );
}

/** Blocs de contexte (planche AdminConfig), fournis à l'IA. */
export const CONTEXT_BLOCKS = [
  {
    title: "Culture et valeurs",
    content: [
      "Transparence, autonomie, feedback chaque semaine. On écrit avant de réunir.",
      "Les décisions importantes sont documentées dans Notion avec leur contexte.",
      "Chacun peut questionner une décision, à condition de proposer une alternative.",
      "Le droit à l'erreur est réel : on fait un post-mortem sans chercher de coupable.",
    ].join("\n"),
  },
  {
    title: "Équipes",
    content: [
      "Produit, Data, Sales, Ops, Marketing : rôles et responsabilités de chacune.",
      "Produit (Claire Petit) conçoit et livre l'application Nébula.",
      "Data (Élodie Garnier) fournit les données et tableaux de bord internes et clients.",
      "Sales (Marc Leroy) gère la prospection, la vente et le succès client.",
      "Ops (Karim Haddad) s'occupe de l'IT, des accès, du matériel et des locaux.",
      "Marketing (Romain Faure) porte la marque, le contenu et l'acquisition.",
    ].join("\n"),
  },
  {
    title: "Outils",
    content: [
      "Notion, Slack, GitHub, Figma, HubSpot. Qui donne les accès et comment.",
      "Les accès se demandent dans #it-support ; Karim Haddad les valide sous 24 h.",
      "Notion est le wiki de référence : les pages marquées « Référence » sont tenues à jour.",
      "Slack sert aux échanges rapides ; les décisions sont reportées dans Notion.",
    ].join("\n"),
  },
  {
    title: "Process",
    content: [
      "Release toutes les deux semaines, revue de code obligatoire, démo le vendredi.",
      "Chaque sprint dure deux semaines et se termine par une démo ouverte à tous.",
      "Toute modification de code passe par une pull request relue par une autre personne.",
      "Les congés se posent dans l'outil RH et sont validés par le manager.",
    ].join("\n"),
  },
];

/** Objectifs d'équipe (Produit : planche Manager). */
export const TEAM_OBJECTIVES: Partial<Record<TeamName, string[]>> = {
  Produit: [
    "Livrer la v2 du tableau de bord",
    "Maîtriser le cycle de release",
    "Rencontrer chaque équipe métier",
  ],
  Data: ["Fiabiliser les tableaux de bord clients", "Documenter l'entrepôt de données"],
  Sales: ["Maîtriser la démo produit", "Signer un premier client"],
  Ops: ["Automatiser l'arrivée des nouveaux", "Réduire les tickets IT récurrents"],
  Marketing: ["Lancer la campagne de printemps", "Connaître le persona client"],
};

export const TAGS = [
  { label: "Culture", color: "#7A2E5A" },
  { label: "Outils", color: "#2563EB" },
  { label: "Équipe", color: "#1B6B43" },
  { label: "Technique", color: "#B45309" },
];

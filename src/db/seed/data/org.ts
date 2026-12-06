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

type PersonLinks = { team: TeamName | null; manager: string | null; contactTopics?: string[] };

const p = (
  key: string,
  fullName: string,
  jobTitle: string,
  { team, manager, contactTopics = [] }: PersonLinks,
): PersonSeed => ({ key, fullName, jobTitle, team, manager, contactTopics });

/** Les 42 personnes de l'organigramme. */
export const PEOPLE: PersonSeed[] = [
  // Direction et responsables
  p("jeanne", "Jeanne Morel", "CEO", { team: null, manager: null, contactTopics: ["Vision", "Stratégie"] }),
  p("claire", "Claire Petit", "Responsable Produit", { team: "Produit", manager: "jeanne", contactTopics: ["Priorités produit", "Roadmap"] }),
  p("marc", "Marc Leroy", "Responsable Sales", { team: "Sales", manager: "jeanne", contactTopics: ["Clients", "Démos commerciales"] }),
  p("karim", "Karim Haddad", "Responsable IT et Ops", { team: "Ops", manager: "jeanne", contactTopics: ["Accès", "Matériel"] }),
  p("elodie", "Élodie Garnier", "Responsable Data", { team: "Data", manager: "jeanne", contactTopics: ["Tableaux de bord", "Données clients"] }),
  p("romain", "Romain Faure", "Responsable Marketing", { team: "Marketing", manager: "jeanne", contactTopics: ["Marque", "Campagnes"] }),
  p("laura", "Laura Nguyen", "Responsable RH", { team: null, manager: "jeanne", contactTopics: ["Congés", "Mutuelle", "Paie"] }),

  // Équipe Produit
  p("sarah", "Sarah Benali", "Product designer", { team: "Produit", manager: "claire", contactTopics: ["Maquettes", "UI"] }),
  p("yanis", "Yanis Roux", "Développeur back-end", { team: "Produit", manager: "claire", contactTopics: ["API", "Base de données"] }),
  p("lucie", "Lucie Perrin", "Développeuse front-end", { team: "Produit", manager: "claire", contactTopics: ["Design system", "Accessibilité"] }),
  p("alexandre", "Alexandre Roy", "Tech lead", { team: "Produit", manager: "claire", contactTopics: ["Architecture", "Revue de code"] }),
  p("mathilde", "Mathilde Colin", "Product manager", { team: "Produit", manager: "claire", contactTopics: ["Specs", "Retours clients"] }),
  p("bastien", "Bastien Henry", "Ingénieur DevOps", { team: "Produit", manager: "claire", contactTopics: ["Déploiements", "Releases"] }),
  p("michel", "Michel Durand", "Développeur front-end", { team: "Produit", manager: "claire" }),
  p("amina", "Amina Diallo", "Product manager", { team: "Produit", manager: "claire" }),
  p("ines", "Inès Lambert", "Data analyst", { team: "Produit", manager: "claire" }),
  p("thomas", "Thomas Girard", "Développeur back-end", { team: "Produit", manager: "claire" }),
  p("nina", "Nina Rousseau", "Product designer", { team: "Produit", manager: "claire" }),
  p("paul", "Paul Lefèvre", "Développeur mobile", { team: "Produit", manager: "claire" }),
  p("sofia", "Sofia Martins", "QA engineer", { team: "Produit", manager: "claire" }),

  // Data
  p("sophie", "Sophie Marchand", "Data engineer", { team: "Data", manager: "elodie", contactTopics: ["Pipelines", "Entrepôt de données"] }),
  p("quentin", "Quentin Dupuis", "Data scientist", { team: "Data", manager: "elodie", contactTopics: ["Modèles", "Expérimentations"] }),
  p("elsa", "Elsa Brun", "Analytics engineer", { team: "Data", manager: "elodie", contactTopics: ["dbt", "Métriques"] }),
  p("manon", "Manon Chevalier", "Data analyst", { team: "Data", manager: "elodie" }),
  p("lucas", "Lucas Moreau", "Data engineer", { team: "Data", manager: "elodie" }),

  // Sales
  p("victor", "Victor Lemaire", "Account executive", { team: "Sales", manager: "marc", contactTopics: ["Grands comptes"] }),
  p("pauline", "Pauline Garcia", "Sales development rep", { team: "Sales", manager: "marc", contactTopics: ["Prospection"] }),
  p("adrien", "Adrien Fabre", "Customer success manager", { team: "Sales", manager: "marc", contactTopics: ["Renouvellements", "Onboarding clients"] }),
  p("hugo", "Hugo Martin", "Account executive", { team: "Sales", manager: "marc" }),
  p("julien", "Julien Bernard", "Sales development rep", { team: "Sales", manager: "marc" }),
  p("chloe", "Chloé Dubois", "Customer success manager", { team: "Sales", manager: "marc" }),
  p("theo", "Théo Gauthier", "Account executive", { team: "Sales", manager: "marc" }),

  // Ops
  p("clara", "Clara Vidal", "Office manager", { team: "Ops", manager: "karim", contactTopics: ["Locaux", "Badges"] }),
  p("helene", "Hélène Caron", "Comptable", { team: "Ops", manager: "karim", contactTopics: ["Notes de frais", "Factures"] }),
  p("mehdi", "Mehdi Amrani", "Administrateur systèmes", { team: "Ops", manager: "karim", contactTopics: ["Réseau", "VPN"] }),
  p("lea", "Léa Fontaine", "Chargée des opérations", { team: "Ops", manager: "karim" }),
  p("antoine", "Antoine Mercier", "Technicien support IT", { team: "Ops", manager: "karim" }),

  // Marketing
  p("jade", "Jade Morin", "Content manager", { team: "Marketing", manager: "romain", contactTopics: ["Blog", "Réseaux sociaux"] }),
  p("louis", "Louis Renard", "Growth marketer", { team: "Marketing", manager: "romain", contactTopics: ["Acquisition", "SEO"] }),
  p("zoe", "Zoé Barbier", "Product marketing manager", { team: "Marketing", manager: "romain", contactTopics: ["Lancements", "Messages clés"] }),
  p("emma", "Emma Robin", "Chargée de communication", { team: "Marketing", manager: "romain" }),
  p("nathan", "Nathan Blanc", "Growth marketer", { team: "Marketing", manager: "romain" }),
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

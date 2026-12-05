// Parcours pré-écrit, utilisé quand l'IA est indisponible ou renvoie une sortie inutilisable :
// la démo ne casse jamais. Il ne cite que des personnes, documents et objectifs du contexte.
import type { GenerationContext } from "./context";
import type { Draft, DraftMission } from "./schema";

type Stage = Draft["stages"][number];

type Pieces = {
  hr: string | null;
  it: string | null;
  manager: string | null;
  buddy: string | null;
  sources: (pattern: RegExp) => string[];
  tag: (label: string) => string[];
  teamObjective: (index: number) => string | null;
  jobTitle: string;
};

function personMatching(context: GenerationContext, pattern: RegExp): string | null {
  const found = context.people.find((p) => pattern.test([p.jobTitle, ...p.contactTopics].join(" ")));
  return found?.alias ?? null;
}

function pickBuddy(context: GenerationContext): string | null {
  const colleagues = context.people.filter((p) => !p.isManager && p.teamName !== null && p.teamName === context.teamName);
  const notBoss = colleagues.find((p) => !/responsable|head|directeur|directrice|ceo/i.test(p.jobTitle ?? ""));
  return (notBoss ?? colleagues[0])?.alias ?? null;
}

function piecesOf(context: GenerationContext): Pieces {
  return {
    hr: personMatching(context, /cong[eé]s|mutuelle|ressources humaines|\brh\b/i),
    it: personMatching(context, /acc[eè]s|mat[eé]riel|s[eé]curit[eé]|\bit\b/i),
    manager: context.people.find((p) => p.isManager)?.alias ?? null,
    buddy: pickBuddy(context),
    sources: (pattern) => context.sources.filter((s) => pattern.test(s.title)).slice(0, 2).map((s) => s.alias),
    tag: (label) => (context.tags.some((t) => t.label === label) ? [label] : []),
    teamObjective: (index) => context.objectives[index]?.alias ?? null,
    jobTitle: context.jobTitle ?? "ton métier",
  };
}

type MissionSpec = Omit<DraftMission, "key" | "prerequisites" | "sourceIds" | "tags"> & {
  prerequisites?: string[];
  sourceIds?: string[];
  tags?: string[];
};

function withKeys(specs: MissionSpec[], firstIndex: number): DraftMission[] {
  return specs.map((spec, offset) => ({
    key: `m${firstIndex + offset}`,
    prerequisites: [],
    sourceIds: [],
    tags: [],
    ...spec,
  }));
}

function beforeArrivalStage(p: Pieces): Stage {
  return {
    period: "before_arrival",
    title: "Préparer ton arrivée",
    objective: "Arriver avec ton dossier prêt et une première idée des priorités de l'équipe.",
    missions: withKeys(
      [
        {
          title: "Compléter ton dossier administratif",
          description:
            "Remplis ton dossier administratif et ton affiliation à la mutuelle. Si un point n'est pas clair, écris à la personne indiquée. La mission est faite quand ton dossier est complet.",
          why: "Régler l'administratif avant l'arrivée libère la première semaine pour l'installation et l'équipe.",
          kind: "personal",
          objectiveRef: null,
          validation: "self",
          referentPersonId: p.hr,
          sourceIds: p.sources(/dossier|rh|ressources/i),
          tags: p.tag("Culture"),
        },
        {
          title: "Lire les priorités de l'équipe",
          description:
            "Lis les documents de référence qui présentent les priorités de l'équipe, puis note deux ou trois questions à poser à ton manager. La mission est faite quand tes questions sont prêtes.",
          why: "Connaître les priorités dès le départ aide à comprendre pourquoi chaque tâche existe.",
          kind: "team",
          objectiveRef: p.teamObjective(0),
          validation: "self",
          referentPersonId: p.manager,
          sourceIds: p.sources(/vision|produit|priorit/i),
          tags: p.tag("Culture"),
        },
      ],
      1,
    ),
  };
}

function firstWeekStage(p: Pieces): Stage {
  return {
    period: "week_1",
    title: "T'installer dans l'équipe",
    objective: "Avoir un poste opérationnel, connaître les rituels et les personnes clés.",
    missions: withKeys([...installationMissions(p), ...teamLifeMissions(p)], 3),
  };
}

function installationMissions(p: Pieces): MissionSpec[] {
  return [
    {
      title: "Configurer ton poste de travail",
      description:
        "Suis le guide d'installation de ton poste, demande tes accès aux outils de l'équipe et active la double authentification. La mission est faite quand tu peux travailler sur ton poste.",
      why: "Les accès prennent du temps : les demander le premier jour évite d'attendre la fin de la semaine.",
      kind: "personal",
      objectiveRef: "perso-1",
      validation: "self",
      referentPersonId: p.it,
      sourceIds: p.sources(/setup|poste|acc[eè]s|outils/i),
      tags: p.tag("Outils"),
    },
    {
      title: "Suivre la formation sécurité",
      description:
        "Suis la formation sécurité obligatoire de la première semaine et installe le gestionnaire de mots de passe. La mission est faite quand la formation est terminée.",
      why: "Cette formation est obligatoire et conditionne l'accès à certains outils.",
      kind: "personal",
      objectiveRef: null,
      validation: "self",
      referentPersonId: p.it,
      sourceIds: p.sources(/s[eé]curit[eé]/i),
      tags: p.tag("Outils"),
    },
  ];
}

function teamLifeMissions(p: Pieces): MissionSpec[] {
  return [
    {
      title: "Rencontrer ton équipe et ton buddy",
      description:
        "Prends un moment avec chaque membre de l'équipe et avec ton buddy pour comprendre le rôle de chacun. La mission est faite quand tu as parlé à tout le monde.",
      why: "Savoir qui fait quoi évite de solliciter les mauvaises personnes pendant les premières semaines.",
      kind: "team",
      objectiveRef: p.teamObjective(2),
      validation: "self",
      referentPersonId: p.buddy ?? p.manager,
      tags: p.tag("Équipe"),
    },
    {
      title: "Participer aux rituels de l'équipe",
      description:
        "Assiste aux réunions régulières de l'équipe (point d'équipe, démonstration) et repère le rythme de travail. La mission est faite quand tu as suivi un cycle complet.",
      why: "Voir le rythme tôt aide à planifier ses premières contributions.",
      kind: "team",
      objectiveRef: p.teamObjective(1),
      validation: "self",
      referentPersonId: p.manager,
      tags: p.tag("Équipe"),
    },
  ];
}

function firstContributionStage(p: Pieces): Stage {
  return {
    period: "weeks_2_3",
    title: "Première contribution",
    objective: "Livrer une première tâche concrète en suivant la façon de travailler de l'équipe.",
    missions: withKeys(
      [
        {
          title: "Livrer ta première tâche",
          description: `Choisis avec ton buddy une première tâche de ton métier (${p.jobTitle}), réalise-la en suivant le guide de contribution, puis présente-la à l'équipe. La mission est faite quand elle est livrée et présentée.`,
          why: "Une première livraison permet de traverser tout le circuit de relecture sur un petit sujet.",
          kind: "personal",
          objectiveRef: "perso-2",
          validation: "manager",
          referentPersonId: p.buddy ?? p.manager,
          sourceIds: p.sources(/contribution|guide/i),
          tags: p.tag("Technique"),
          prerequisites: ["m3"],
        },
        {
          title: "Comprendre le cycle de livraison",
          description:
            "Lis le process de livraison de l'équipe et suis une livraison de bout en bout. La mission est faite quand tu sais décrire les étapes dans l'ordre.",
          why: "Comprendre le rythme de livraison évite les surprises au moment de livrer à son tour.",
          kind: "team",
          objectiveRef: p.teamObjective(1),
          validation: "self",
          referentPersonId: p.manager,
          sourceIds: p.sources(/release|livraison|process/i),
          tags: p.tag("Outils"),
        },
      ],
      7,
    ),
  };
}

function autonomyStage(p: Pieces): Stage {
  return {
    period: "month_2",
    title: "Gagner en autonomie",
    objective: "Porter un sujet de bout en bout et connaître les équipes voisines.",
    missions: withKeys(
      [
        {
          title: "Porter un sujet de bout en bout",
          description:
            "Choisis avec ton manager un sujet à prendre en charge, de la préparation à la livraison. La mission est faite quand il est livré et présenté à l'équipe.",
          why: "Porter un sujet complet est la meilleure preuve d'autonomie.",
          kind: "team",
          objectiveRef: p.teamObjective(0),
          validation: "manager",
          referentPersonId: p.manager,
          tags: p.tag("Technique"),
          prerequisites: ["m7"],
        },
        {
          title: "Rencontrer les équipes voisines",
          description:
            "Prends un moment avec un responsable de chaque équipe voisine pour comprendre son travail et ce qu'elle attend de la tienne. La mission est faite quand tu as rencontré chacun.",
          why: "Connaître les équipes voisines facilite les échanges quand un sujet les traverse.",
          kind: "team",
          objectiveRef: p.teamObjective(2),
          validation: "self",
          referentPersonId: p.manager,
          tags: p.tag("Équipe"),
        },
      ],
      9,
    ),
  };
}

function reviewStage(p: Pieces): Stage {
  return {
    period: "month_3",
    title: "Faire le bilan",
    objective: "Prendre du recul sur ces trois mois et fixer la suite.",
    missions: withKeys(
      [
        {
          title: "Faire le bilan avec ton manager",
          description:
            "Prépare un court bilan de tes trois premiers mois (ce qui a marché, ce qui a manqué), puis échange avec ton manager sur la suite. La mission est faite quand le bilan est partagé.",
          why: "Le bilan permet d'ajuster l'accompagnement et de fixer les prochains objectifs.",
          kind: "personal",
          objectiveRef: "perso-2",
          validation: "manager",
          referentPersonId: p.manager,
          tags: p.tag("Culture"),
          prerequisites: ["m9"],
        },
      ],
      11,
    ),
  };
}

export function fallbackDraft(context: GenerationContext): Draft {
  const pieces = piecesOf(context);
  return {
    buddy: {
      personId: pieces.buddy ?? "",
      reason: "Collègue de l'équipe, disponible pour répondre aux questions du quotidien.",
    },
    personalObjectives: [
      { key: "perso-1", title: "Être autonome sur les outils et le fonctionnement de l'équipe" },
      { key: "perso-2", title: "Apporter une première contribution visible" },
    ],
    stages: [
      beforeArrivalStage(pieces),
      firstWeekStage(pieces),
      firstContributionStage(pieces),
      autonomyStage(pieces),
      reviewStage(pieces),
    ],
  };
}

// Seed Nébula : un onboardé à chaque état, dates relatives au jour du seed.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { count } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";

import * as schema from "@/db/schema";

import {
  addBusinessDays,
  addDays,
  addHours,
  at,
  startOfDay,
  toDateString,
} from "./dates";
import {
  journeyFor,
  NEGATIVE_COMMENTS,
  NOT_USEFUL_MISSIONS,
  PERIOD_DUE_DAYS,
  POSITIVE_COMMENTS,
  STAGES,
  TEAM_MISSIONS,
  COMMON_MISSIONS,
  type MissionSeed,
  type Period,
} from "./data/journeys";
import {
  COMPANY_NAME,
  CONTEXT_BLOCKS,
  emailOf,
  PEOPLE,
  TAGS,
  TEAM_MANAGERS,
  TEAM_OBJECTIVES,
  TEAMS,
  type TeamName,
} from "./data/org";
import { CONNECTIONS, type SourceItemSeed } from "./data/sources";
import { createRng } from "./random";

export type SeedDb = PostgresJsDatabase<typeof schema>;

type Insert<T extends { $inferInsert: unknown }> = T["$inferInsert"];

const PERIOD_ORDER: Period[] = [
  "before_arrival",
  "week_1",
  "weeks_2_3",
  "month_2",
  "month_3",
];

export const NINA_CV_PATH = join(
  process.cwd(),
  "src/db/seed/files/cv-nina-rousseau.pdf",
);

/** État voulu pour un onboardé actif. */
type ActiveSpec = {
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

const ACTIVE_SPECS: ActiveSpec[] = [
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
const COMPLETED_KEYS = [
  "sarah", "yanis", "lucie", "alexandre", "mathilde", "bastien",
  "sophie", "quentin", "elsa",
  "victor", "pauline", "adrien",
  "clara", "helene", "mehdi",
  "jade", "louis", "zoe",
];

const CITIES = ["Paris", "Lyon", "Nantes", "Lille", "Bordeaux", "Toulouse", "Montreuil"];
const LEARNING = ["Documentation écrite", "Pair programming", "Vidéos courtes", "Échanges en 1:1", "Exercices pratiques"];
const SKILLS_BY_TEAM: Record<TeamName, string[]> = {
  Produit: ["React", "TypeScript", "Figma", "Node.js", "PostgreSQL", "Tests automatisés", "Accessibilité"],
  Data: ["SQL", "Python", "dbt", "BigQuery", "Metabase", "Statistiques"],
  Sales: ["Prospection", "Négociation", "HubSpot", "Démo produit", "Relation client"],
  Ops: ["Support IT", "Google Workspace", "Réseau", "Gestion des achats", "Process"],
  Marketing: ["Rédaction", "SEO", "Réseaux sociaux", "Analytics", "Campagnes e-mail"],
};

export type SeedSummary = Record<string, number>;

export async function seed(
  db: SeedDb,
  options: { now?: Date } = {},
): Promise<SeedSummary> {
  const [{ users }] = await db.select({ users: count() }).from(schema.user);
  if (users > 0) {
    throw new Error(
      "La base n'est pas vide : lance `pnpm db:reset` pour repartir de zéro.",
    );
  }

  const now = options.now ?? new Date();
  const today = startOfDay(now);
  const rng = createRng(20261206);
  const uid = () => rng.uuid();

  // --- Lignes à insérer ---
  const userRows: Insert<typeof schema.user>[] = [];
  const teamRows: Insert<typeof schema.team>[] = [];
  const personRows: Insert<typeof schema.person>[] = [];
  const contextRows: Insert<typeof schema.contextBlock>[] = [];
  const connectionRows: Insert<typeof schema.sourceConnection>[] = [];
  const itemRows: Insert<typeof schema.sourceItem>[] = [];
  const onboardingRows: Insert<typeof schema.onboarding>[] = [];
  const cvRows: Insert<typeof schema.cvDocument>[] = [];
  const profileRows: Insert<typeof schema.profile>[] = [];
  const objectiveRows: Insert<typeof schema.objective>[] = [];
  const stageRows: Insert<typeof schema.stage>[] = [];
  const missionRows: Insert<typeof schema.mission>[] = [];
  const prerequisiteRows: Insert<typeof schema.missionPrerequisite>[] = [];
  const tagRows: Insert<typeof schema.tag>[] = [];
  const missionTagRows: Insert<typeof schema.missionTag>[] = [];
  const missionSourceRows: Insert<typeof schema.missionSource>[] = [];
  const feedbackRows: Insert<typeof schema.missionFeedback>[] = [];
  const eventRows: Insert<typeof schema.calendarEvent>[] = [];
  const notificationRows: Insert<typeof schema.notification>[] = [];

  // --- Entreprise, équipes, organigramme ---
  const companyRow = { id: uid(), name: COMPANY_NAME };

  const personId = new Map<string, string>();
  const userId = new Map<string, string>();
  const teamId = new Map<TeamName, string>();
  for (const person of PEOPLE) personId.set(person.key, uid());
  for (const team of TEAMS) teamId.set(team, uid());

  const byKey = new Map(PEOPLE.map((p) => [p.key, p]));
  const person = (key: string) => {
    const found = byKey.get(key);
    if (!found) throw new Error(`Personne inconnue dans le seed : ${key}`);
    return found;
  };

  const managerKeys = new Set(Object.values(TEAM_MANAGERS));
  const activeKeys = ["michel", ...ACTIVE_SPECS.map((s) => s.key)];
  const pendingKeys = ["nina", "paul", "sofia"];
  const accountKeys = [
    "jeanne",
    ...managerKeys,
    ...activeKeys,
    ...pendingKeys,
    ...COMPLETED_KEYS,
  ];

  for (const key of accountKeys) {
    const p = person(key);
    const id = uid();
    userId.set(key, id);
    userRows.push({
      id,
      name: p.fullName,
      email: emailOf(p.fullName),
      emailVerified: true,
      role: key === "jeanne" ? "admin" : managerKeys.has(key) ? "manager" : "onboardee",
      teamId: p.team ? teamId.get(p.team)! : null,
      personId: personId.get(key)!,
    });
  }

  for (const team of TEAMS) {
    teamRows.push({
      id: teamId.get(team)!,
      name: team,
      managerUserId: userId.get(TEAM_MANAGERS[team])!,
    });
  }

  for (const p of PEOPLE) {
    personRows.push({
      id: personId.get(p.key)!,
      fullName: p.fullName,
      jobTitle: p.jobTitle,
      teamId: p.team ? teamId.get(p.team)! : null,
      managerPersonId: p.manager ? personId.get(p.manager)! : null,
      email: emailOf(p.fullName),
      contactTopics: p.contactTopics ?? [],
    });
  }

  CONTEXT_BLOCKS.forEach((block, position) =>
    contextRows.push({ id: uid(), ...block, position }),
  );

  // --- Objectifs et tags d'équipe ---
  const teamObjectiveIds = new Map<TeamName, string[]>();
  const teamTagIds = new Map<TeamName, Map<string, string>>();
  for (const team of TEAMS) {
    const ids = (TEAM_OBJECTIVES[team] ?? []).map((title) => {
      const id = uid();
      objectiveRows.push({ id, kind: "team", teamId: teamId.get(team)!, title });
      return id;
    });
    teamObjectiveIds.set(team, ids);

    const tags = new Map<string, string>();
    for (const tag of TAGS) {
      const id = uid();
      tags.set(tag.label, id);
      tagRows.push({ id, teamId: teamId.get(team)!, ...tag });
    }
    teamTagIds.set(team, tags);
  }

  // --- Sources simulées ---
  const sourceItemId = new Map<string, string>();
  for (const connection of CONNECTIONS) {
    const connectionId = uid();
    connectionRows.push({
      id: connectionId,
      provider: connection.provider,
      status: connection.connected ? "connected" : "disconnected",
      summary: connection.summary,
      lastSyncedAt: connection.connected ? addHours(now, -2) : null,
      teamId: null,
    });
    const walk = (items: SourceItemSeed[], parentId: string | null) => {
      for (const item of items) {
        const id = uid();
        sourceItemId.set(item.key, id);
        itemRows.push({
          id,
          connectionId,
          parentId,
          kind: item.kind,
          title: item.title,
          url: `${connection.baseUrl}/${item.key}`,
          content: item.content ?? null,
          isReference: item.isReference ?? false,
          enabledForAi: item.enabledForAi ?? true,
        });
        if (item.children) walk(item.children, id);
      }
    };
    walk(connection.items, null);
  }

  // --- Outils de construction des parcours ---
  const profileFor = (
    key: string,
    onboardingId: string,
    validatedAt: Date | null,
    extractedAt: Date,
  ) => {
    const p = person(key);
    const team = p.team!;
    const [firstName, ...rest] = p.fullName.split(" ");
    const skills = [...SKILLS_BY_TEAM[team]]
      .sort(() => rng.next() - 0.5)
      .slice(0, 4);
    profileRows.push({
      id: uid(),
      onboardingId,
      firstName,
      lastName: rest.join(" "),
      city: rng.pick(CITIES),
      languages: rng.chance(0.6) ? ["Français", "Anglais"] : ["Français", "Anglais", "Espagnol"],
      yearsOfExperience: rng.int(1, 9),
      education: rng.pick([
        "Master en informatique",
        "École d'ingénieurs",
        "École de commerce",
        "Licence professionnelle",
        "Master en statistiques",
      ]),
      lastPosition: `${p.jobTitle} chez ${rng.pick(["Qonto", "une agence web", "une PME industrielle", "un éditeur SaaS", "une start-up de la fintech"])}`,
      skills,
      learningPreferences: [rng.pick(LEARNING), rng.pick(LEARNING)].filter(
        (v, i, a) => a.indexOf(v) === i,
      ),
      threeMonthGoals: `Être autonome comme ${p.jobTitle.toLowerCase()} et connaître chaque équipe.`,
      fieldOrigins: {
        firstName: "cv",
        lastName: "cv",
        city: "cv",
        languages: "cv",
        yearsOfExperience: "cv",
        education: "cv",
        lastPosition: "cv",
        skills: "edited",
        learningPreferences: "manual",
        threeMonthGoals: "manual",
      },
      extractedAt,
      validatedAt,
    });
  };

  const addStage = (onboardingId: string, period: Period, position: number) => {
    const id = uid();
    stageRows.push({
      id,
      onboardingId,
      position,
      title: STAGES[period].title,
      objective: STAGES[period].objective,
      period,
    });
    return id;
  };

  /** Ajoute les étapes et missions d'un parcours. Renvoie les ids des missions par titre. */
  const addMissions = (
    key: string,
    onboardingId: string,
    missions: (MissionSeed & {
      status: "todo" | "submitted" | "returned" | "done";
      due: Date;
      completedAt?: Date | null;
      submittedAt?: Date | null;
    })[],
    options: { periods?: Period[]; personalObjectiveId?: string } = {},
  ) => {
    const team = person(key).team!;
    const periods =
      options.periods ??
      PERIOD_ORDER.filter((period) => missions.some((m) => m.period === period));
    const stageIds = new Map<Period, string>();
    periods.forEach((period, i) =>
      stageIds.set(period, addStage(onboardingId, period, i)),
    );

    const ids = new Map<string, string>();
    missions.forEach((mission, position) => {
      const id = uid();
      ids.set(mission.title, id);
      const done = mission.status === "done";
      const byManager = mission.validation === "manager";
      const submitted = mission.status === "submitted" || (done && byManager);
      const referent =
        mission.referent && mission.referent !== key
          ? personId.get(mission.referent)!
          : null;
      missionRows.push({
        id,
        onboardingId,
        stageId: stageIds.get(mission.period) ?? null,
        position,
        title: mission.title,
        description: mission.description,
        why: mission.why,
        kind: mission.kind,
        objectiveId:
          mission.kind === "team"
            ? (teamObjectiveIds.get(team)?.[mission.objective ?? 0] ?? null)
            : (options.personalObjectiveId ?? null),
        validationType: mission.validation,
        status: mission.status,
        dueDate: toDateString(mission.due),
        referentPersonId: referent,
        deliverableUrl:
          submitted && byManager
            ? `https://www.notion.so/nebula/livrable-${id.slice(0, 8)}`
            : null,
        deliverableNote:
          submitted && byManager ? "Voici mon livrable, dis-moi ce que tu en penses." : null,
        submittedAt: submitted
          ? (mission.submittedAt ?? addDays(mission.completedAt ?? now, -1))
          : null,
        managerComment: done && byManager && rng.chance(0.5) ? "Beau travail, merci !" : null,
        validatedAt: done && byManager ? mission.completedAt : null,
        completedAt: done ? mission.completedAt : null,
      });
      const tagId = teamTagIds.get(team)?.get(mission.tag);
      if (tagId) missionTagRows.push({ missionId: id, tagId });
      const sourceId = mission.source && sourceItemId.get(mission.source);
      if (sourceId) missionSourceRows.push({ missionId: id, sourceItemId: sourceId });
    });

    // Quelques prérequis logiques.
    const require = (mission: string, prerequisite: string) => {
      const a = ids.get(mission);
      const b = ids.get(prerequisite);
      if (a && b) prerequisiteRows.push({ missionId: a, prerequisiteMissionId: b });
    };
    require("Présenter ta contribution à la démo de sprint", "Corriger un premier ticket « good first issue »");
    require("Corriger un premier ticket « good first issue »", "Configurer tes accès aux outils");
    require("Préparer ta première démo produit", "Maîtriser le pitch Nébula");
    require("Porter un sujet de bout en bout", "Faire le bilan avec ton manager");
    return ids;
  };

  const naturalDue = (arrival: Date, period: Period) => {
    const [min, max] = PERIOD_DUE_DAYS[period];
    return addBusinessDays(addDays(arrival, rng.int(min, max)), 0);
  };

  /** Répartit des dates de fin entre `from` et `to` (heures de bureau). */
  const spreadCompletions = (n: number, from: Date, to: Date) =>
    Array.from({ length: n }, (_, i) => {
      const t = from.getTime() + ((to.getTime() - from.getTime()) * (i + 1)) / n;
      const d = at(addBusinessDays(new Date(t), 0), rng.int(9, 17), rng.pick([0, 15, 30, 45]));
      return d > now ? addHours(now, -1) : d;
    });

  const addFeedback = (
    missionId: string,
    onboardingId: string,
    notUseful: boolean,
    probability: number,
  ) => {
    if (!rng.chance(probability)) return;
    const useful = notUseful ? rng.chance(0.25) : rng.chance(0.88);
    feedbackRows.push({
      id: uid(),
      missionId,
      onboardingId,
      useful,
      comment: rng.chance(0.6)
        ? rng.pick(useful ? POSITIVE_COMMENTS : NEGATIVE_COMMENTS)
        : null,
    });
  };

  const managerOf = (key: string) => userId.get(TEAM_MANAGERS[person(key).team!])!;
  const buddies = (team: TeamName) =>
    COMPLETED_KEYS.filter((k) => person(k).team === team);

  const baseOnboarding = (key: string, arrival: Date) => {
    const p = person(key);
    return {
      id: uid(),
      onboardeeUserId: userId.get(key)!,
      managerUserId: managerOf(key),
      teamId: teamId.get(p.team!)!,
      jobTitle: p.jobTitle,
      arrivalDate: toDateString(arrival),
    };
  };

  const activeOnboarding = (key: string, arrival: Date, buddy: string) => {
    const base = baseOnboarding(key, arrival);
    const invitedAt = at(addDays(arrival, -14), 10);
    onboardingRows.push({
      ...base,
      status: "active",
      buddyPersonId: personId.get(buddy)!,
      invitedAt,
      profileValidatedAt: at(addDays(arrival, -10), 18),
      draftGeneratedAt: at(addDays(arrival, -10), 18, 5),
      activatedAt: at(addDays(arrival, -8), 11),
      tourCompletedAt: at(arrival, 9, 30),
      createdAt: invitedAt,
    });
    profileFor(key, base.id, at(addDays(arrival, -10), 18), at(addDays(arrival, -12), 9));
    const objectiveId = uid();
    objectiveRows.push({
      id: objectiveId,
      kind: "personal",
      onboardingId: base.id,
      title: `Être autonome comme ${person(key).jobTitle.toLowerCase()} d'ici 3 mois`,
    });
    return { onboardingId: base.id, objectiveId };
  };

  // --- Michel Durand : la planche Main, « Jour 4 » ---
  const michelArrival = addDays(today, -3);
  const michel = activeOnboarding("michel", michelArrival, "yanis");
  const T = (title: string) => {
    const all = [...COMMON_MISSIONS, ...TEAM_MISSIONS.Produit];
    const found = all.find((m) => m.title === title);
    if (!found) throw new Error(`Mission inconnue : ${title}`);
    return found;
  };
  const michelIds = addMissions(
    "michel",
    michel.onboardingId,
    [
      {
        ...T("Configurer tes accès aux outils"),
        period: "week_1",
        title: "Configurer ton environnement de développement",
        description: "Installe ton poste en suivant la page Notion « Setup poste dev ».",
        why: "Tu pourras lancer l'application et contribuer dès ta première semaine.",
        source: "notion-setup-dev",
        referent: "yanis",
        status: "done",
        due: addDays(today, -2),
        completedAt: at(addDays(today, -2), 16, 10),
      },
      {
        ...T("Rencontrer chaque membre de ton équipe"),
        kind: "personal",
        period: "week_1",
        title: "Rencontrer Sarah, ta référente design",
        description: "Prends 30 minutes avec Sarah pour découvrir le design system.",
        why: "Sarah valide les composants que tu vas coder.",
        source: undefined,
        referent: "sarah",
        status: "done",
        due: addDays(today, -1),
        completedAt: at(addDays(today, -1), 14, 30),
      },
      {
        ...T("Lire la charte d'architecture front-end"),
        period: "week_1",
        title: "Lire la charte d’architecture front-end",
        status: "todo",
        due: addBusinessDays(today, 1),
      },
      {
        ...T("Compléter ton dossier RH et ta mutuelle"),
        status: "todo",
        due: addBusinessDays(today, -1),
      },
      {
        ...T("Corriger un premier ticket « good first issue »"),
        status: "todo",
        due: addBusinessDays(today, 4),
      },
      {
        ...T("Présenter ta contribution à la démo de sprint"),
        status: "todo",
        due: addBusinessDays(today, 5),
      },
    ],
    {
      periods: ["before_arrival", "week_1", "weeks_2_3", "month_2"],
      personalObjectiveId: michel.objectiveId,
    },
  );
  feedbackRows.push({
    id: uid(),
    missionId: michelIds.get("Configurer ton environnement de développement")!,
    onboardingId: michel.onboardingId,
    useful: true,
    comment: "La page Notion était très claire, tout a marché du premier coup.",
  });

  const michelEvents = [
    { title: "Point d'équipe Produit", day: 1, start: [9, 30], end: [10, 0], location: "Google Meet", mission: null },
    { title: "Formation sécurité et accès", day: 2, start: [14, 0], end: [15, 0], location: "Salle Orion", mission: "Configurer ton environnement de développement" },
    { title: "1:1 avec Claire", day: 4, start: [11, 0], end: [11, 30], location: "Bureau de Claire", mission: null },
    { title: "Démo de sprint", day: 5, start: [16, 0], end: [17, 0], location: "Open space", mission: "Présenter ta contribution à la démo de sprint" },
  ] as const;
  for (const e of michelEvents) {
    const day = addBusinessDays(today, e.day);
    eventRows.push({
      id: uid(),
      onboardingId: michel.onboardingId,
      missionId: e.mission ? michelIds.get(e.mission)! : null,
      title: e.title,
      startsAt: at(day, e.start[0], e.start[1]),
      endsAt: at(day, e.end[0], e.end[1]),
      location: e.location,
      provider: "calendar",
    });
  }

  // --- Autres onboardés actifs ---
  const activeOnboardingIds = new Map<string, string>([["michel", michel.onboardingId]]);
  const activeMissionIds = new Map<string, Map<string, string>>();
  for (const spec of ACTIVE_SPECS) {
    const team = person(spec.key).team!;
    const arrival = addDays(today, -spec.daysSinceArrival);
    const buddy = spec.buddy ?? rng.pick(buddies(team));
    const { onboardingId, objectiveId } = activeOnboarding(spec.key, arrival, buddy);
    activeOnboardingIds.set(spec.key, onboardingId);

    const journey = journeyFor(team);
    const submitted = new Set(spec.submitted ?? []);
    const lateTitled = new Map(
      (spec.late ?? []).filter((l) => l.title).map((l) => [l.title!, l.businessDays]),
    );
    const forcedTodo = new Set(spec.todo ?? []);
    const reserved = (t: string) => submitted.has(t) || lateTitled.has(t) || forcedTodo.has(t);

    const doneTitles = new Set(
      journey.filter((m) => !reserved(m.title)).slice(0, spec.done).map((m) => m.title),
    );
    const untitledLate = (spec.late ?? []).filter((l) => !l.title).map((l) => l.businessDays);
    const lateTitles = new Map(lateTitled);
    for (const m of journey) {
      if (untitledLate.length === 0) break;
      if (!doneTitles.has(m.title) && !reserved(m.title)) {
        lateTitles.set(m.title, untitledLate.shift()!);
      }
    }
    const chosen = new Set([...doneTitles, ...submitted, ...lateTitles.keys(), ...forcedTodo]);
    for (const m of journey) {
      if (chosen.size >= spec.total) break;
      chosen.add(m.title);
    }

    const selected = journey.filter((m) => chosen.has(m.title));
    const lastDone = at(
      addBusinessDays(today, -(spec.lastDoneBusinessDaysAgo ?? 1)),
      17,
    );
    const completions = spreadCompletions(
      doneTitles.size,
      addDays(arrival, -3),
      lastDone,
    );
    let doneIndex = 0;
    const missions = selected.map((m) => {
      const natural = naturalDue(arrival, m.period);
      if (doneTitles.has(m.title)) {
        return { ...m, status: "done" as const, due: natural, completedAt: completions[doneIndex++] };
      }
      if (submitted.has(m.title)) {
        return {
          ...m,
          validation: "manager" as const,
          status: "submitted" as const,
          due: addBusinessDays(today, 1),
          submittedAt: at(addBusinessDays(today, -1), 10, 15),
        };
      }
      if (lateTitles.has(m.title)) {
        return { ...m, status: "todo" as const, due: addBusinessDays(today, -lateTitles.get(m.title)!) };
      }
      const due = natural > today ? natural : addBusinessDays(today, rng.int(2, 8));
      return { ...m, status: "todo" as const, due };
    });
    const ids = addMissions(spec.key, onboardingId, missions, { personalObjectiveId: objectiveId });
    activeMissionIds.set(spec.key, ids);
    for (const m of missions) {
      if (m.status === "done") addFeedback(ids.get(m.title)!, onboardingId, false, 0.4);
    }
  }

  // --- Nina Rousseau : invitée, CV joint, profil à faire ---
  {
    const arrival = addDays(today, 5);
    const base = baseOnboarding("nina", arrival);
    const invitedAt = at(addDays(today, -2), 10, 30);
    onboardingRows.push({ ...base, status: "invited", invitedAt, createdAt: invitedAt });
    if (existsSync(NINA_CV_PATH)) {
      cvRows.push({
        id: uid(),
        onboardingId: base.id,
        fileName: "cv-nina-rousseau.pdf",
        mimeType: "application/pdf",
        data: readFileSync(NINA_CV_PATH),
        uploadedByUserId: userId.get("claire")!,
      });
    }
  }

  // --- Paul Lefèvre : profil validé, génération à lancer ---
  {
    const arrival = addDays(today, 12);
    const base = baseOnboarding("paul", arrival);
    const invitedAt = at(addDays(today, -4), 9, 45);
    const validatedAt = at(addDays(today, -1), 18, 20);
    onboardingRows.push({
      ...base,
      status: "profile_validated",
      invitedAt,
      profileValidatedAt: validatedAt,
      createdAt: invitedAt,
    });
    profileFor("paul", base.id, validatedAt, at(addDays(today, -3), 20));
  }

  // --- Sofia Martins : brouillon prêt à relire ---
  {
    const arrival = addDays(today, 8);
    const base = baseOnboarding("sofia", arrival);
    const invitedAt = at(addDays(today, -6), 11);
    const generatedAt = at(addDays(today, -1), 9, 12);
    onboardingRows.push({
      ...base,
      status: "draft_ready",
      buddyPersonId: personId.get("lucie")!,
      invitedAt,
      profileValidatedAt: at(addDays(today, -1), 9, 10),
      draftGeneratedAt: generatedAt,
      createdAt: invitedAt,
    });
    profileFor("sofia", base.id, at(addDays(today, -1), 9, 10), at(addDays(today, -5), 19));
    const objectiveId = uid();
    objectiveRows.push({
      id: objectiveId,
      kind: "personal",
      onboardingId: base.id,
      title: "Mettre en place les tests end-to-end de la v2 d'ici 3 mois",
    });
    const draft: MissionSeed[] = [
      T("Configurer tes accès aux outils"),
      T("Compléter ton dossier RH et ta mutuelle"),
      T("Suivre la formation sécurité"),
      {
        ...T("Lire la charte d'architecture front-end"),
        title: "Lire le plan de test de la v2",
        description: "Lis le plan de test de la v2 du tableau de bord et liste les zones à risque.",
        why: "La v2 est la priorité du trimestre : la qualité doit suivre.",
        source: "notion-contribution",
      },
      {
        ...T("Corriger un premier ticket « good first issue »"),
        title: "Écrire tes premiers tests end-to-end",
        description: "Automatise le parcours de connexion avec Playwright.",
        why: "Les tests end-to-end sécurisent chaque release.",
        referent: "alexandre",
      },
      T("Présenter ta contribution à la démo de sprint"),
      T("Suivre une release de bout en bout"),
      T("Atelier roadmap avec les Sales"),
    ].map((m) =>
      m.period === "before_arrival" ? { ...m, period: "week_1" as const } : m,
    );
    addMissions(
      "sofia",
      base.id,
      draft.map((m) => ({ ...m, status: "todo" as const, due: naturalDue(arrival, m.period) })),
      { personalObjectiveId: objectiveId },
    );
  }

  // --- Historique : parcours terminés ---
  for (const key of COMPLETED_KEYS) {
    const team = person(key).team!;
    const arrival = addBusinessDays(addDays(today, -rng.int(100, 185)), 0);
    const base = baseOnboarding(key, arrival);
    const completedAt = at(addDays(arrival, rng.int(80, 92)), 17, 30);
    const invitedAt = at(addDays(arrival, -14), 10);
    onboardingRows.push({
      ...base,
      status: "completed",
      buddyPersonId: personId.get(rng.pick(buddies(team).filter((k) => k !== key)))!,
      invitedAt,
      profileValidatedAt: at(addDays(arrival, -10), 18),
      draftGeneratedAt: at(addDays(arrival, -10), 18, 5),
      activatedAt: at(addDays(arrival, -8), 11),
      tourCompletedAt: at(arrival, 9, 30),
      completedAt,
      celebratedAt: addHours(completedAt, 1),
      finalTips: [
        { title: "Continue à documenter", body: "Ce que tu as appris mérite une page Notion pour le prochain arrivant." },
        { title: "Deviens buddy", body: "Tu connais maintenant le parcours : accompagne la prochaine recrue." },
      ],
      createdAt: invitedAt,
    });
    profileFor(key, base.id, at(addDays(arrival, -10), 18), at(addDays(arrival, -12), 9));

    const journey = journeyFor(team);
    const withNotUseful = [
      ...journey.slice(0, 2),
      ...NOT_USEFUL_MISSIONS,
      ...journey.slice(2),
    ];
    const completions = spreadCompletions(
      withNotUseful.length,
      addDays(arrival, -3),
      addDays(completedAt, -1),
    );
    const missions = withNotUseful.map((m, i) => ({
      ...m,
      status: "done" as const,
      due: naturalDue(arrival, m.period),
      completedAt: completions[i],
    }));
    const ids = addMissions(key, base.id, missions, {
      periods: PERIOD_ORDER,
    });
    const notUseful = new Set(NOT_USEFUL_MISSIONS.map((m) => m.title));
    for (const m of missions) {
      addFeedback(ids.get(m.title)!, base.id, notUseful.has(m.title), notUseful.has(m.title) ? 0.9 : 0.7);
    }
  }

  // --- Notifications ---
  const michelUser = userId.get("michel")!;
  const claireUser = userId.get("claire")!;
  const notify = (
    user: string,
    kind: string,
    title: string,
    body: string,
    href: string,
    hoursAgo: number,
    read = false,
  ) => {
    const createdAt = addHours(now, -hoursAgo);
    notificationRows.push({
      id: uid(),
      userId: user,
      kind,
      title,
      body,
      href,
      readAt: read ? addHours(createdAt, 1) : null,
      createdAt,
    });
  };
  const missionHref = (id: string | undefined) => `/missions/${id}`;
  notify(michelUser, "welcome", "Bienvenue chez Nébula !", "Ton parcours d'intégration est prêt.", "/", 80, true);
  notify(michelUser, "mission_due", "Mission en retard", "« Compléter ton dossier RH et ta mutuelle » était prévue hier.", missionHref(michelIds.get("Compléter ton dossier RH et ta mutuelle")), 3);
  notify(michelUser, "event", "Demain : point d'équipe Produit", "09:30 – 10:00 · Google Meet", "/agenda", 5);
  notify(michelUser, "buddy", "Yanis est ton buddy", "N'hésite pas à lui écrire sur Slack pour toute question.", "/organigramme", 30);

  const aminaOnboarding = activeOnboardingIds.get("amina")!;
  const inesOnboarding = activeOnboardingIds.get("ines")!;
  notify(claireUser, "deliverable_submitted", "Livrable à valider", "Amina Diallo a déposé « Corriger un premier ticket « good first issue » ».", `/manager/onboardes/${aminaOnboarding}`, 6);
  notify(claireUser, "deliverable_submitted", "Livrable à valider", "Inès Lambert a déposé « Atelier roadmap avec les Sales ».", `/manager/onboardes/${inesOnboarding}`, 20);
  notify(claireUser, "draft_ready", "Brouillon prêt à relire", "Le parcours de Sofia Martins a été généré.", "/manager/onboardes", 26);
  notify(claireUser, "late_missions", "3 missions en retard", "Amina Diallo a 3 missions en retard, dont une de plus de 3 jours ouvrés.", `/manager/onboardes/${aminaOnboarding}`, 2);
  notify(claireUser, "weekly", "Résumé de la semaine", "4 onboardés actifs dans l'équipe Produit.", "/manager", 72, true);

  // --- Insertion ---
  await db.transaction(async (tx) => {
    const insert = async <T extends Parameters<typeof tx.insert>[0]>(
      table: T,
      rows: Insert<T>[],
    ) => {
      for (let i = 0; i < rows.length; i += 500) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await tx.insert(table).values(rows.slice(i, i + 500) as any);
      }
    };
    await insert(schema.user, userRows);
    await insert(schema.company, [companyRow]);
    await insert(schema.team, teamRows);
    await insert(schema.person, personRows);
    await insert(schema.contextBlock, contextRows);
    await insert(schema.sourceConnection, connectionRows);
    await insert(schema.sourceItem, itemRows);
    await insert(schema.onboarding, onboardingRows);
    await insert(schema.cvDocument, cvRows);
    await insert(schema.profile, profileRows);
    await insert(schema.objective, objectiveRows);
    await insert(schema.stage, stageRows);
    await insert(schema.mission, missionRows);
    await insert(schema.missionPrerequisite, prerequisiteRows);
    await insert(schema.tag, tagRows);
    await insert(schema.missionTag, missionTagRows);
    await insert(schema.missionSource, missionSourceRows);
    await insert(schema.missionFeedback, feedbackRows);
    await insert(schema.calendarEvent, eventRows);
    await insert(schema.notification, notificationRows);
  });

  return {
    users: userRows.length,
    teams: teamRows.length,
    people: personRows.length,
    sourceItems: itemRows.length,
    onboardings: onboardingRows.length,
    stages: stageRows.length,
    missions: missionRows.length,
    feedbacks: feedbackRows.length,
    events: eventRows.length,
    notifications: notificationRows.length,
    cvDocuments: cvRows.length,
  };
}

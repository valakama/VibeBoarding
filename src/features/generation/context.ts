// Construit tout ce que l'IA lit pour générer un brouillon : un texte Markdown où chaque
// personne, document et objectif porte un identifiant lisible (`p-claire-petit`, `notion-charte-front`…).
// C'est le seul endroit à remplacer pour passer un jour à une recherche (RAG) : aujourd'hui,
// tout ce que l'admin autorise part dans le prompt.
import type { SourceProvider } from "@/db/schema";

import type { GenerationInput, ProfileInput, SourceItemInput } from "./types";

const MAX_ITEM_CHARS = 1_500;

const PROVIDER_LABELS: Record<SourceProvider, string> = {
  notion: "Notion",
  slack: "Slack",
  drive: "Google Drive",
  calendar: "Google Calendar",
  confluence: "Confluence",
};

export type ContextPerson = {
  alias: string;
  id: string;
  fullName: string;
  jobTitle: string | null;
  teamName: string | null;
  contactTopics: string[];
  isManager: boolean;
};
export type ContextSource = { alias: string; id: string; provider: SourceProvider; title: string; isReference: boolean };

export type GenerationContext = {
  markdown: string;
  people: ContextPerson[];
  sources: ContextSource[];
  objectives: { alias: string; id: string; title: string }[];
  tags: { id: string; label: string }[];
  jobTitle: string | null;
  teamName: string | null;
};

function slug(text: string): string {
  const base = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
  return base || "element";
}

/** Identifiants lisibles et uniques : `p-lucie-perrin`, puis `p-lucie-perrin-2` en cas de doublon. */
function createAliaser() {
  const used = new Set<string>();
  return (prefix: string, label: string): string => {
    const base = `${prefix}-${slug(label)}`;
    let alias = base;
    for (let n = 2; used.has(alias); n += 1) alias = `${base}-${n}`;
    used.add(alias);
    return alias;
  };
}

/** Un élément est lisible s'il est activé, ainsi que tous ses parents, dans une connexion active de l'entreprise ou de l'équipe. */
function readableSources(items: SourceItemInput[], teamId: string | null): SourceItemInput[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const isEnabled = (item: SourceItemInput): boolean => {
    for (let current: SourceItemInput | undefined = item, depth = 0; current && depth < 20; depth += 1) {
      if (!current.enabledForAi) return false;
      current = current.parentId ? byId.get(current.parentId) : undefined;
    }
    return true;
  };
  return items.filter((item) => {
    if (!item.connected) return false;
    if (item.connectionTeamId !== null && item.connectionTeamId !== teamId) return false;
    // Les espaces et dossiers sans contenu ne servent que d'arborescence.
    if (!item.content && (item.kind === "space" || item.kind === "folder")) return false;
    return isEnabled(item);
  });
}

function truncate(text: string): string {
  const clean = text.trim();
  return clean.length > MAX_ITEM_CHARS ? `${clean.slice(0, MAX_ITEM_CHARS)}…` : clean;
}

function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${isoDate}T12:00:00Z`));
}

function joined(values: string[]): string | null {
  return values.length > 0 ? values.join(", ") : null;
}

function endSentence(text: string): string {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function identityEntries({ onboarding }: GenerationInput): [string, string | null][] {
  const position = [onboarding.jobTitle, onboarding.teamName && `équipe ${onboarding.teamName}`].filter(Boolean).join(", ");
  return [
    ["Poste", position || null],
    ["Arrivée", onboarding.arrivalDate ? formatDate(onboarding.arrivalDate) : null],
  ];
}

function profileEntries(profile: ProfileInput): [string, string | null][] {
  return [
    ["Ville", profile.city],
    ["Langues", joined(profile.languages)],
    ["Expérience", profile.yearsOfExperience === null ? null : `${profile.yearsOfExperience} ans`],
    ["Formation", profile.education],
    ["Dernier poste", profile.lastPosition],
    ["Compétences", joined(profile.skills)],
    ["Apprend de préférence", joined(profile.learningPreferences)],
    ["Objectifs pour ses trois premiers mois", profile.threeMonthGoals],
  ];
}

function profileLines(input: GenerationInput): string[] {
  const entries = [...identityEntries(input), ...(input.profile ? profileEntries(input.profile) : [])];
  return entries.flatMap(([label, value]) => (value ? [`- ${label} : ${endSentence(value)}`] : []));
}

function sourceSection(sources: { source: SourceItemInput; alias: string }[]): string[] {
  const lines: string[] = [];
  for (const provider of Object.keys(PROVIDER_LABELS) as SourceProvider[]) {
    const group = sources.filter(({ source }) => source.provider === provider);
    if (group.length === 0) continue;
    lines.push(`### ${PROVIDER_LABELS[provider]}`);
    for (const { source, alias } of group) {
      const reference = source.isReference ? " (Référence)" : "";
      const head = `- **${source.title}** \`${alias}\`${reference}`;
      lines.push(source.content ? `${head} : ${truncate(source.content)}` : head);
    }
    lines.push("");
  }
  return lines;
}

export function buildGenerationContext(input: GenerationInput): GenerationContext {
  const aliasFor = createAliaser();
  const { onboarding } = input;

  const people: ContextPerson[] = input.people
    .filter((person) => person.id !== onboarding.onboardeePersonId)
    .map((person) => ({
      alias: aliasFor("p", person.fullName),
      ...person,
      isManager: person.id === onboarding.managerPersonId,
    }));
  const sources = readableSources(input.sources, onboarding.teamId).map((source) => ({
    source,
    alias: aliasFor(source.provider, source.title),
  }));
  const objectives = input.teamObjectives.map((objective) => ({ ...objective, alias: aliasFor("obj", objective.title) }));

  const markdown = [
    `Génère le brouillon du parcours d'intégration de ${onboarding.onboardeeName} à partir du contexte ci-dessous.`,
    `# Entreprise : ${input.companyName}`,
    "## Contexte",
    ...input.contextBlocks.map((block) => `### ${block.title}\n${block.content.trim()}`),
    "## Documents autorisés",
    ...sourceSection(sources),
    "## Objectifs de l'équipe",
    ...(objectives.length > 0 ? objectives.map((o) => `- ${o.title} \`${o.alias}\``) : ["Aucun objectif d'équipe défini."]),
    "## Tags de thème",
    input.tags.length > 0 ? input.tags.map((tag) => tag.label).join(", ") : "Aucun tag défini.",
    "## Organigramme",
    ...people.map(personLine),
    `# Profil de ${onboarding.onboardeeName}`,
    ...profileLines(input),
  ].join("\n\n").replace(/\n{3,}/g, "\n\n");

  return {
    markdown: `${markdown}\n`,
    people,
    sources: sources.map(({ source, alias }) => ({
      alias,
      id: source.id,
      provider: source.provider,
      title: source.title,
      isReference: source.isReference,
    })),
    objectives,
    tags: input.tags,
    jobTitle: onboarding.jobTitle,
    teamName: onboarding.teamName,
  };
}

function personLine(person: ContextPerson): string {
  const role = [person.jobTitle, person.teamName].filter(Boolean).join(", ");
  const manager = person.isManager ? " Manager de la personne qui arrive (ne peut pas être son buddy)." : "";
  const topics = person.contactTopics.length > 0 ? ` Contacter pour : ${person.contactTopics.join(", ")}.` : "";
  return `- ${person.fullName} \`${person.alias}\`${role ? ` : ${role}.` : "."}${manager}${topics}`;
}

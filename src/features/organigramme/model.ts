import Papa from "papaparse";

export type OrgPerson = {
  id: string;
  fullName: string;
  jobTitle: string | null;
  teamId: string | null;
  teamName: string | null;
  managerPersonId: string | null;
  managerName: string | null;
  email: string | null;
  contactTopics: string[];
};

export type OrgTeam = {
  id: string;
  name: string;
};

export type OrgTeamGroup = {
  teamName: string;
  managers: OrgPerson[];
  members: OrgPerson[];
};

export type OrgHierarchy = {
  leaders: OrgPerson[];
  teams: OrgTeamGroup[];
};

export type ParsedCsvRow = {
  lineNumber: number;
  fullName: string;
  jobTitle: string;
  teamName: string;
  managerName: string;
  email: string;
  error: string | null;
};

export type CsvPreviewResult = {
  rows: ParsedCsvRow[];
  errorCount: number;
};

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function parseContactTopics(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export function filterOrgPeople(people: readonly OrgPerson[], query: string): OrgPerson[] {
  const needle = normalizeText(query);
  if (!needle) return [...people];
  return people.filter((person) => {
    const haystack = [
      person.fullName,
      person.jobTitle ?? "",
      person.teamName ?? "",
      person.email ?? "",
      ...person.contactTopics,
    ]
      .map(normalizeText)
      .join(" ");
    return haystack.includes(needle);
  });
}

export function buildOrgHierarchy(people: readonly OrgPerson[]): OrgHierarchy {
  const leaderIds = new Set<string>();
  const leaders = people
    .filter((p) => !p.teamName)
    .sort((a, b) => (a.managerPersonId ? 1 : 0) - (b.managerPersonId ? 1 : 0) || a.fullName.localeCompare(b.fullName, "fr"));

  for (const leader of leaders) leaderIds.add(leader.id);

  const byTeam = new Map<string, OrgPerson[]>();
  for (const person of people) {
    if (!person.teamName) continue;
    const list = byTeam.get(person.teamName) ?? [];
    list.push(person);
    byTeam.set(person.teamName, list);
  }

  const teams: OrgTeamGroup[] = [...byTeam.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "fr"))
    .map(([teamName, group]) => {
      const teamIds = new Set(group.map((p) => p.id));
      const managers = group
        .filter((p) => !p.managerPersonId || !teamIds.has(p.managerPersonId) || leaderIds.has(p.managerPersonId))
        .sort((a, b) => a.fullName.localeCompare(b.fullName, "fr"));
      const managerIdSet = new Set(managers.map((m) => m.id));
      const members = group
        .filter((p) => !managerIdSet.has(p.id))
        .sort((a, b) => a.fullName.localeCompare(b.fullName, "fr"));
      return { teamName, managers, members };
    });

  return { leaders, teams };
}

function readColumn(row: Record<string, string>, keys: readonly string[]): string {
  for (const [k, v] of Object.entries(row)) {
    const norm = normalizeText(k);
    if (keys.includes(norm)) return (v ?? "").trim();
  }
  return "";
}

export function parseOrgCsv(
  csvText: string,
  existingNames: readonly string[],
): CsvPreviewResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const rawRows = parsed.data.map((record, index) => ({
    lineNumber: index + 2,
    fullName: readColumn(record, ["nom", "fullname", "name"]),
    jobTitle: readColumn(record, ["poste", "jobtitle", "role"]),
    teamName: readColumn(record, ["equipe", "team"]),
    managerName: readColumn(record, ["manager", "responsable"]),
    email: readColumn(record, ["e-mail", "email", "mail"]),
  }));

  const knownManagers = new Set([
    ...existingNames.map(normalizeText),
    ...rawRows.map((r) => normalizeText(r.fullName)).filter(Boolean),
  ]);

  const rows: ParsedCsvRow[] = rawRows.map((row) => {
    let error: string | null = null;
    if (!row.fullName) {
      error = "Nom manquant";
    } else if (row.managerName && !knownManagers.has(normalizeText(row.managerName))) {
      error = "Manager introuvable";
    }
    return { ...row, error };
  });

  return { rows, errorCount: rows.filter((r) => r.error !== null).length };
}

import { asc } from "drizzle-orm";
import { connection } from "next/server";

import { db } from "@/db";
import { person, team } from "@/db/schema";

import type { OrgPerson, OrgTeam } from "./model";

export type OrgChartData = {
  people: OrgPerson[];
  teams: OrgTeam[];
};

export async function loadOrgChart(): Promise<OrgChartData> {
  await connection();
  const [teamRows, personRows] = await Promise.all([
    db.query.team.findMany({
      columns: { id: true, name: true },
      orderBy: asc(team.name),
    }),
    db.query.person.findMany({
      columns: {
        id: true,
        fullName: true,
        jobTitle: true,
        teamId: true,
        managerPersonId: true,
        email: true,
        contactTopics: true,
      },
      orderBy: asc(person.fullName),
    }),
  ]);

  const teamNameById = new Map(teamRows.map((t) => [t.id, t.name]));
  const personNameById = new Map(personRows.map((p) => [p.id, p.fullName]));

  const people: OrgPerson[] = personRows.map((p) => ({
    id: p.id,
    fullName: p.fullName,
    jobTitle: p.jobTitle,
    teamId: p.teamId,
    teamName: p.teamId ? (teamNameById.get(p.teamId) ?? null) : null,
    managerPersonId: p.managerPersonId,
    managerName: p.managerPersonId ? (personNameById.get(p.managerPersonId) ?? null) : null,
    email: p.email,
    contactTopics: p.contactTopics ?? [],
  }));

  return { people, teams: teamRows };
}

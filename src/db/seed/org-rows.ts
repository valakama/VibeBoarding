// Entreprise, comptes, équipes, organigramme, contexte, objectifs et tags d'équipe.
import { type SeedContext, person } from "./context";
import {
  COMPANY_NAME,
  CONTEXT_BLOCKS,
  emailOf,
  PEOPLE,
  TAGS,
  TEAM_MANAGERS,
  TEAM_OBJECTIVES,
  TEAMS,
} from "./data/org";
import { ACTIVE_SPECS, COMPLETED_KEYS, PENDING_KEYS } from "./specs";

const MANAGER_KEYS = new Set(Object.values(TEAM_MANAGERS));

export function roleOf(key: string): "admin" | "manager" | "onboardee" {
  if (key === "jeanne") return "admin";
  return MANAGER_KEYS.has(key) ? "manager" : "onboardee";
}

function accountKeys(): string[] {
  const activeKeys = ["michel", ...ACTIVE_SPECS.map((s) => s.key)];
  return ["jeanne", ...MANAGER_KEYS, ...activeKeys, ...PENDING_KEYS, ...COMPLETED_KEYS];
}

function seedAccounts(ctx: SeedContext) {
  for (const key of accountKeys()) {
    const p = person(key);
    const id = ctx.uid();
    ctx.userId.set(key, id);
    ctx.rows.user.push({
      id,
      name: p.fullName,
      email: emailOf(p.fullName),
      emailVerified: true,
      role: roleOf(key),
      teamId: p.team ? ctx.teamId.get(p.team)! : null,
      personId: ctx.personId.get(key)!,
    });
  }
}

function seedTeamsAndPeople(ctx: SeedContext) {
  for (const team of TEAMS) {
    ctx.rows.team.push({ id: ctx.teamId.get(team)!, name: team, managerUserId: ctx.userId.get(TEAM_MANAGERS[team])! });
  }
  for (const p of PEOPLE) {
    ctx.rows.person.push({
      id: ctx.personId.get(p.key)!,
      fullName: p.fullName,
      jobTitle: p.jobTitle,
      teamId: p.team ? ctx.teamId.get(p.team)! : null,
      managerPersonId: p.manager ? ctx.personId.get(p.manager)! : null,
      email: emailOf(p.fullName),
      contactTopics: p.contactTopics ?? [],
    });
  }
}

function seedTeamObjectivesAndTags(ctx: SeedContext) {
  for (const team of TEAMS) {
    const ids = (TEAM_OBJECTIVES[team] ?? []).map((title) => {
      const id = ctx.uid();
      ctx.rows.objective.push({ id, kind: "team", teamId: ctx.teamId.get(team)!, title });
      return id;
    });
    ctx.teamObjectiveIds.set(team, ids);

    const tags = new Map<string, string>();
    for (const tag of TAGS) {
      const id = ctx.uid();
      tags.set(tag.label, id);
      ctx.rows.tag.push({ id, teamId: ctx.teamId.get(team)!, ...tag });
    }
    ctx.teamTagIds.set(team, tags);
  }
}

/** L'ordre des appels à `uid()` fixe les identifiants : ne pas le changer. */
export function seedOrganisation(ctx: SeedContext) {
  ctx.rows.company.push({ id: ctx.uid(), name: COMPANY_NAME });
  for (const p of PEOPLE) ctx.personId.set(p.key, ctx.uid());
  for (const team of TEAMS) ctx.teamId.set(team, ctx.uid());
  seedAccounts(ctx);
  seedTeamsAndPeople(ctx);
  CONTEXT_BLOCKS.forEach((block, position) => ctx.rows.contextBlock.push({ id: ctx.uid(), ...block, position }));
  seedTeamObjectivesAndTags(ctx);
}

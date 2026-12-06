// Onboardés actifs (hors Michel) : missions faites, déposées, en retard ou à faire selon leur spec.
import { type SeedContext, teamOf } from "./context";
import { addBusinessDays, addDays, at } from "./dates";
import { journeyFor, type MissionSeed } from "./data/journeys";
import {
  activeOnboarding,
  addFeedback,
  addMissions,
  buddies,
  naturalDue,
  type PlannedMission,
  spreadCompletions,
} from "./journey-tools";
import { ACTIVE_SPECS, type ActiveSpec } from "./specs";

/** Répartition des missions d'un parcours entre les états voulus. */
type JourneyPlan = {
  done: Set<string>;
  submitted: Set<string>;
  late: Map<string, number>;
  selected: MissionSeed[];
};

/** Les retards sans titre tombent sur les premières missions libres du parcours. */
function lateMissions(journey: MissionSeed[], spec: ActiveSpec, isFree: (title: string) => boolean) {
  const late = new Map((spec.late ?? []).filter((l) => l.title).map((l) => [l.title!, l.businessDays]));
  const untitled = (spec.late ?? []).filter((l) => !l.title).map((l) => l.businessDays);
  for (const m of journey) {
    if (untitled.length === 0) break;
    if (isFree(m.title)) late.set(m.title, untitled.shift()!);
  }
  return late;
}

/** Complète les missions imposées par les suivantes du parcours, jusqu'au total voulu. */
function selectMissions(journey: MissionSeed[], total: number, imposed: string[]) {
  const chosen = new Set(imposed);
  for (const m of journey) {
    if (chosen.size >= total) break;
    chosen.add(m.title);
  }
  return journey.filter((m) => chosen.has(m.title));
}

export function planJourney(journey: MissionSeed[], spec: ActiveSpec): JourneyPlan {
  const submitted = new Set(spec.submitted ?? []);
  const forcedTodo = new Set(spec.todo ?? []);
  const titledLate = new Set((spec.late ?? []).flatMap((l) => (l.title ? [l.title] : [])));
  const reserved = (t: string) => submitted.has(t) || titledLate.has(t) || forcedTodo.has(t);
  const done = new Set(journey.filter((m) => !reserved(m.title)).slice(0, spec.done).map((m) => m.title));
  const late = lateMissions(journey, spec, (t) => !done.has(t) && !reserved(t));
  const selected = selectMissions(journey, spec.total, [...done, ...submitted, ...late.keys(), ...forcedTodo]);
  return { done, submitted, late, selected };
}

type MissionDates = { arrival: Date; completions: Date[] };

function plannedMission(ctx: SeedContext, m: MissionSeed, plan: JourneyPlan, dates: MissionDates): PlannedMission {
  const { today } = ctx;
  const natural = naturalDue(ctx, dates.arrival, m.period);
  if (plan.done.has(m.title)) {
    return { ...m, status: "done", due: natural, completedAt: dates.completions.shift() };
  }
  if (plan.submitted.has(m.title)) {
    return {
      ...m,
      validation: "manager",
      status: "submitted",
      due: addBusinessDays(today, 1),
      submittedAt: at(addBusinessDays(today, -1), 10, 15),
    };
  }
  if (plan.late.has(m.title)) {
    return { ...m, status: "todo", due: addBusinessDays(today, -plan.late.get(m.title)!) };
  }
  const due = natural > today ? natural : addBusinessDays(today, ctx.rng.int(2, 8));
  return { ...m, status: "todo", due };
}

function seedActive(ctx: SeedContext, spec: ActiveSpec): string {
  const { today } = ctx;
  const team = teamOf(spec.key);
  const arrival = addDays(today, -spec.daysSinceArrival);
  const buddy = spec.buddy ?? ctx.rng.pick(buddies(team));
  const { onboardingId, objectiveId } = activeOnboarding(ctx, spec.key, arrival, buddy);

  const plan = planJourney(journeyFor(team), spec);
  const lastDone = at(addBusinessDays(today, -(spec.lastDoneBusinessDaysAgo ?? 1)), 17);
  const completions = spreadCompletions(ctx, plan.done.size, { from: addDays(arrival, -3), to: lastDone });
  const missions = plan.selected.map((m) => plannedMission(ctx, m, plan, { arrival, completions }));

  const ids = addMissions(ctx, { key: spec.key, onboardingId, personalObjectiveId: objectiveId }, missions);
  for (const m of missions) {
    if (m.status === "done") addFeedback(ctx, { missionId: ids.get(m.title)!, onboardingId, notUseful: false, probability: 0.4 });
  }
  return onboardingId;
}

/** Renvoie l'id du parcours de chaque onboardé actif. */
export function seedActiveOnboardees(ctx: SeedContext): Map<string, string> {
  return new Map(ACTIVE_SPECS.map((spec) => [spec.key, seedActive(ctx, spec)]));
}

// Historique : parcours terminés, pour les graphiques admin.
import { PERIOD_ORDER, type SeedContext, teamOf } from "./context";
import { addBusinessDays, addDays, addHours, at } from "./dates";
import { journeyFor, NOT_USEFUL_MISSIONS } from "./data/journeys";
import { addFeedback, addMissions, baseOnboarding, buddies, naturalDue, profileFor, spreadCompletions } from "./journey-tools";
import { COMPLETED_KEYS } from "./specs";

const FINAL_TIPS = [
  { title: "Continue à documenter", body: "Ce que tu as appris mérite une page Notion pour le prochain arrivant." },
  { title: "Deviens buddy", body: "Tu connais maintenant le parcours : accompagne la prochaine recrue." },
];

const NOT_USEFUL_TITLES = new Set(NOT_USEFUL_MISSIONS.map((m) => m.title));

function addCompletedOnboarding(ctx: SeedContext, key: string) {
  const { rng } = ctx;
  const arrival = addBusinessDays(addDays(ctx.today, -rng.int(100, 185)), 0);
  const base = baseOnboarding(ctx, key, arrival);
  const completedAt = at(addDays(arrival, rng.int(80, 92)), 17, 30);
  const invitedAt = at(addDays(arrival, -14), 10);
  ctx.rows.onboarding.push({
    ...base,
    status: "completed",
    buddyPersonId: ctx.personId.get(rng.pick(buddies(teamOf(key)).filter((k) => k !== key)))!,
    invitedAt,
    profileValidatedAt: at(addDays(arrival, -10), 18),
    draftGeneratedAt: at(addDays(arrival, -10), 18, 5),
    activatedAt: at(addDays(arrival, -8), 11),
    tourCompletedAt: at(arrival, 9, 30),
    completedAt,
    celebratedAt: addHours(completedAt, 1),
    finalTips: FINAL_TIPS,
    createdAt: invitedAt,
  });
  profileFor(ctx, key, base.id, { validatedAt: at(addDays(arrival, -10), 18), extractedAt: at(addDays(arrival, -12), 9) });
  return { onboardingId: base.id, arrival, completedAt };
}

function seedCompleted(ctx: SeedContext, key: string) {
  const { onboardingId, arrival, completedAt } = addCompletedOnboarding(ctx, key);
  const journey = journeyFor(teamOf(key));
  const withNotUseful = [...journey.slice(0, 2), ...NOT_USEFUL_MISSIONS, ...journey.slice(2)];
  const completions = spreadCompletions(ctx, withNotUseful.length, { from: addDays(arrival, -3), to: addDays(completedAt, -1) });
  const missions = withNotUseful.map((m, i) => ({
    ...m,
    status: "done" as const,
    due: naturalDue(ctx, arrival, m.period),
    completedAt: completions[i],
  }));
  const ids = addMissions(ctx, { key, onboardingId, periods: PERIOD_ORDER }, missions);
  for (const m of missions) {
    const notUseful = NOT_USEFUL_TITLES.has(m.title);
    addFeedback(ctx, { missionId: ids.get(m.title)!, onboardingId, notUseful, probability: notUseful ? 0.9 : 0.7 });
  }
}

export function seedCompletedOnboardings(ctx: SeedContext) {
  for (const key of COMPLETED_KEYS) seedCompleted(ctx, key);
}

import { describe, expect, it } from "vitest";
import { checkPullRequest, runPullRequestCheck } from "./check-pr.mjs";

const valid = {
  title: "Ajoute l'accueil de l'onboardé",
  body: "Closes #17\n\n## Résumé\n",
  headRef: "17-accueil-onboarde",
  authorType: "User",
};

describe("checkPullRequest", () => {
  it("valide une PR conforme", () => {
    expect(checkPullRequest(valid)).toEqual({ errors: [], warnings: [] });
  });

  it("refuse un titre provisoire, sauf sur une PR brouillon", () => {
    expect(checkPullRequest({ ...valid, title: "WIP accueil" }).errors.join()).toMatch(/Titre/);
    expect(checkPullRequest({ ...valid, title: "WIP accueil", draft: true }).errors).toEqual([]);
  });

  it("refuse une PR qui ne ferme aucun ticket", () => {
    expect(checkPullRequest({ ...valid, body: "Voir #17" }).errors.join()).toMatch(/Closes #/);
    expect(checkPullRequest({ ...valid, body: null }).errors).toHaveLength(1);
  });

  it.each(["landing-page", "feat/17-accueil"])("refuse la branche hors convention %s", (headRef) => {
    expect(checkPullRequest({ ...valid, headRef }).errors.join()).toMatch(/<numéro>-<slug>/);
  });

  it("avertit quand la branche et la description visent des tickets différents", () => {
    const result = checkPullRequest({ ...valid, body: "Closes #13" });
    expect(result.errors).toEqual([]);
    expect(result.warnings.join()).toMatch(/#17/);
  });

  it("laisse passer les PR des robots (Dependabot…)", () => {
    expect(checkPullRequest({ title: "Bump x", body: "", headRef: "dependabot/npm/x", authorType: "Bot" })).toEqual({
      errors: [],
      warnings: [],
    });
  });
});

describe("runPullRequestCheck", () => {
  const event = (pr) => ({
    pull_request: { title: valid.title, body: valid.body, head: { ref: valid.headRef }, user: { type: "User" }, draft: false, ...pr },
  });
  const run = (payload) => {
    const lines = [];
    const code = runPullRequestCheck({ event: payload, log: (line) => lines.push(line) });
    return { code, lines };
  };

  it("annonce une PR conforme", () => {
    const { code, lines } = run(event({}));
    expect(code).toBe(0);
    expect(lines).toEqual(["✔ PR conforme : titre, ticket fermé par « Closes #n », branche <numéro>-<slug>."]);
  });

  it("produit des annotations d'erreur et d'avertissement GitHub", () => {
    const failing = run(event({ body: "rien", head: { ref: "landing-page" } }));
    expect(failing.code).toBe(1);
    expect(failing.lines.every((line) => line.startsWith("::error title=Hygiène de PR::"))).toBe(true);
    const warned = run(event({ body: "Closes #13" }));
    expect(warned.code).toBe(0);
    expect(warned.lines[0]).toMatch(/^::warning title=Hygiène de PR::/);
  });

  it("tolère un événement incomplet", () => {
    expect(run({}).lines[0]).toMatch(/::warning::/);
    expect(run({ pull_request: { title: "Titre", body: "Closes #1" } }).lines.join()).toMatch(/Branche « +» hors convention/);
  });
});

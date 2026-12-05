# Tests

TDD obligatoire, **en Vitest** : la section « Tests » du ticket est ta liste. Pour chaque ligne : test rouge → code minimal vert → refactor. Playwright ne sert pas à la boucle TDD : un seul parcours nominal par écran, écrit à la fin.

## La pyramide

```
          ▲   Playwright (e2e/)                 un parcours nominal par écran
         ▲▲▲  Testing Library (*.test.tsx)       composants : rendu, interactions
      ▲▲▲▲▲▲  Vitest unitaire (src/lib/domain)   règles métier pures : la majorité des tests
```

- **Domaine** (`src/lib/domain/**`) : fonctions pures, testées en unitaire. Rapides, nombreux, sans mock.
- **Composants** : Testing Library, rendu et interactions vus par l'utilisateur (`getByRole`, `getByLabelText`).
- **Playwright** : un seul parcours nominal par écran (il couvre aussi le rendu des Server Components async). Cas limites et erreurs : extrais la logique dans une fonction pure et teste-la en Vitest.
- **Harness** (`scripts/**/*.test.mjs`) : tests Node des scripts du harness.

Vitest a trois projets : `app` (node, `src/**/*.test.ts`), `ui` (jsdom, `*.test.tsx` et `src/hooks`, setup `src/test/setup.ts` avec jest-dom) et `harness` (node, `scripts/**/*.test.mjs`).

## Commandes

```sh
pnpm exec vitest run <fichier de test> --reporter=dot   # un fichier, pendant le TDD
pnpm test --reporter=dot                                # tous les tests Vitest
pnpm exec vitest run --coverage                         # avec la couverture
pnpm test:e2e e2e/<fichier>.spec.ts --reporter=line     # ton spec Playwright, avec `pnpm dev` déjà lancé
pnpm lint && pnpm typecheck && pnpm test:coverage       # avant la PR (= pnpm verify)
pnpm build && pnpm test:e2e                             # vérification périodique (voir AGENTS.md), pas à chaque PR
```

## Tests e2e

- Un seul parcours nominal par écran, écrit à la fin du ticket.
- Pendant le dev : seulement ton fichier, avec un `pnpm dev` déjà lancé (Playwright le réutilise, pas de démarrage à froid). La suite complète est une vérification périodique.
- Chaque fichier commence par `loginAs(...)` (`e2e/helpers/login.ts`).
- Il modifie des données : `resetDb()` en `beforeAll`.
- Sélecteurs par rôle et par texte visible, jamais par classe CSS.

## Couverture

Mesurée (v8) sur tout `src`. Seuils bloquants (hook pre-push et `pnpm verify`) à deux endroits seulement :

| Dossier | Lignes | Fonctions | Instructions | Branches |
| --- | --- | --- | --- | --- |
| `src/lib/domain/**` | 90 % | 90 % | 90 % | 85 % |
| `scripts/harness/lib/**` | 90 % | 90 % | 90 % | 85 % |

Pourquoi seulement là : c'est de la logique pure, testable en millisecondes, et une erreur s'y propage partout (retards, relances, tableaux de bord, prise de tickets). Ailleurs, écrans et Server Components sont couverts par leur parcours Playwright : un seuil global pousserait à écrire des tests creux sous la pression du gel.
Les seuils ne baissent jamais pour faire passer une PR.

## Anti-patterns interdits

- Baisser un seuil ou exclure un fichier de la couverture pour passer la CI.
- Commiter un `it.only`, `describe.only` ou `it.skip`.
- Un test sans assertion, ou qui teste l'implémentation (appels internes, état privé) plutôt que le comportement.
- Mocker le domaine : appelle les vraies fonctions pures.
- Un snapshot géant à la place d'assertions précises.
- Dépendre de l'heure réelle : passe la date en paramètre.
- Attendre un délai fixe en e2e : attends un élément visible.
- Des tests qui dépendent de leur ordre d'exécution.
- Un fichier e2e sans `loginAs(...)`, ou qui modifie des données sans `resetDb()` en `beforeAll`.

## Exemple : un test de domaine

```ts
import { describe, expect, it } from "vitest";
import { isStageLate } from "./stage";

describe("Retard d'une étape", () => {
  const today = new Date("2026-12-05");

  it("est en retard si la période est passée et qu'il reste des missions", () => {
    const stage = { periodEnd: new Date("2026-12-04"), missions: [{ done: true }, { done: false }] };
    expect(isStageLate(stage, today)).toBe(true);
  });

  it("n'est pas en retard si toutes les missions sont faites", () => {
    const stage = { periodEnd: new Date("2026-12-04"), missions: [{ done: true }] };
    expect(isStageLate(stage, today)).toBe(false);
  });
});
```

`isStageLate` est un exemple : la date du jour arrive en paramètre, le test ne dépend ni de l'horloge ni de la base.

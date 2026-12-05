---
name: tdd
description: "Boucle TDD rouge → vert → refactor du projet. Liste de tests tirée des critères d'acceptation et de la section Tests du ticket, un test à la fois, sortie rouge montrée avant tout code, code minimal, refactor Clean Code, commit sur vert. Dit quoi tester où (Vitest unitaire, Testing Library, Playwright). Déclencheurs : « fais-le en TDD », « écris le test d'abord », « on part des tests », « ajoute les tests », « teste ce composant », « comment je teste ça ? »."
argument-hint: "[numéro du ticket ou fichier]"
---

# TDD : rouge → vert → refactor

Aucun code de production sans un test rouge qui le réclame.

## 1. Liste de tests

```bash
gh issue view <n> --comments
```

- Pars des « ## Critères d'acceptation » et de la section « ## Tests » (aussi affichées par take-ticket.mjs).
- Un critère = au moins un test. Pour chaque test : nom, fichier, type (unitaire, composant, e2e).
- Ordre : cas nominal simple, puis cas limites, puis erreurs.
- Montre la liste à l'utilisateur avant de commencer. Coche au fur et à mesure.

## 2. Quoi tester où

| Quoi | Fichier | Outil |
|---|---|---|
| Logique pure `src/lib/domain/` | `*.test.ts` à côté du code | Vitest, couverture ≥ 90 % (85 % branches) |
| Composant, emplacement `src/features/<fonctionnalité>/` | `*.test.tsx` à côté du code | Vitest + Testing Library (jsdom) |
| Parcours d'écran, page, Server Component async | `e2e/` | Playwright |
| Script du harness | `scripts/**/*.test.mjs` | Vitest (projet harness, node) |

- Vitest ne teste pas les Server Components async : passe par Playwright. Sors leur logique dans une fonction pure (dans un fichier que ton ticket possède) et teste-la en unitaire.
- Testing Library : requêtes par rôle et texte visible (`getByRole`, `getByText`), interactions avec `@testing-library/user-event`. jest-dom est chargé par `src/test/setup.ts`.
- Playwright : chaque fichier commence par `loginAs(...)` (`e2e/helpers/login.ts`). S'il modifie des données : `resetDb()` dans `beforeAll`.
- Noms de tests en français, qui décrivent le comportement : `it("refuse une date de fin avant la date de début")`.

## 3. Rouge

Écris UN seul test. Lance-le et MONTRE la sortie rouge avant d'écrire le code :

```bash
pnpm exec vitest run <fichier>
```

En e2e : `pnpm test:e2e`.

- Il doit échouer pour la bonne raison : assertion fausse ou fonction absente. Pas une faute de frappe, pas un import cassé.
- Il passe déjà : il ne prouve rien. Revois-le.

## 4. Vert

- Écris le code minimal qui fait passer CE test. Rien que le test ne demande pas.
- Relance le même fichier, montre la sortie verte.
- Lance `pnpm test` : rien d'autre n'a cassé.

## 5. Refactor

Tests verts, améliore le code et les tests sans changer le comportement :

- complexité ≤ 10, profondeur ≤ 3, ≤ 4 paramètres ;
- ≤ 50 lignes par fonction (80 pour un composant `.tsx`), ≤ 300 lignes par fichier ;
- pas de ternaire imbriqué, `===` partout ;
- noms explicites, pas de duplication, pas d'abstraction pour un seul cas.

Relance `pnpm exec vitest run <fichier>` puis `pnpm lint`. Tout reste vert, corrige chaque avertissement.

## 6. Commit sur vert

```bash
git add <fichier de test> <fichier de code>
git commit -m "Ajoute le calcul des retards"
```

- Message court, en français, à l'impératif.
- Le hook pre-commit lance ESLint et les tests Vitest liés aux fichiers indexés. Échec : corrige. `--no-verify` est refusé.
- Test suivant de la liste : retour à l'étape 3.

## 7. Fin de liste

```bash
pnpm exec vitest run --coverage
```

- Seuils bloquants sur `src/lib/domain/**` : 90 % lignes, fonctions, instructions ; 85 % branches.
- Ligne non couverte = code qu'aucun critère ne demande. Supprime-la. Si un critère la demande vraiment, réécris-la en TDD (rouge d'abord).

## Interdits

- Test sans assertion, ou assertion qui ne peut pas échouer (`expect(true)`).
- Snapshot géant (un écran entier en `toMatchSnapshot`).
- `// v8 ignore` pour gagner de la couverture.
- Test écrit après coup pour « faire passer » la couverture.
- Modifier un test rouge pour qu'il passe sans comprendre pourquoi il échoue.

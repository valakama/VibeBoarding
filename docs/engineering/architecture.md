# Architecture

Next.js 16.5, React 19, TypeScript strict. Avant de coder, lis la doc dans `node_modules/next/dist/docs/` : `proxy.ts` remplace `middleware.ts`, `cacheComponents` est activé.
Tu ne modifies que les fichiers « Possède » de ton ticket, où qu'ils soient.

## Carte des dossiers

| Dossier | Contenu |
| --- | --- |
| `src/app/` | Routes, layouts, pages. Composent les emplacements et appellent `requireRole` sur chaque page. |
| `src/features/<fonctionnalité>/` | Emplacements : un fichier par bloc d'écran. Tu remplis les tiens, jamais ceux des autres. |
| `src/components/ui/` | Primitives shadcn copiées dans le dépôt. **Figé.** |
| `src/components/{shell,vb,bado}/` | Composants partagés entre écrans. |
| `src/lib/domain/` | Règles métier pures. Possédé par #11, lu par les autres. |
| `src/lib/auth/` | Session : `session.ts` (`requireUser`, `requireRole`). |
| `src/lib/{ai,email,notify}/` | Services : IA, e-mails, notifications. |
| `src/db/schema/` | Schéma de la base. **Figé.** |
| `src/db/seed/` | Données de démo. |
| `e2e/` | Tests Playwright. `e2e/helpers/login.ts` fournit `loginAs(...)`. |

## Sens des dépendances

```
  src/app          routes, layouts, pages
     │
     ▼
  src/features     emplacements (blocs d'écran)
     │
     ▼
  src/lib          domain (pur)  ·  auth, ai, email, notify (services)
     │
     ▼
  src/db           schema, seed

  src/components   partagés : importés par app et features, n'importent jamais features ni app
  src/lib/domain   ne prend de src/db que des types : import type … from "@/db/schema"
```

Une flèche descend, jamais ne remonte. Pas de sécurité avancée (hackathon) : `requireRole` sur chaque page suffit.

## Les règles ESLint qui l'imposent (en erreur)

| Fichiers | N'importent jamais | Corrige en… |
| --- | --- | --- |
| `src/lib/domain/**` | `next`, `react`, `@/app`, `@/components`, `@/features`, `@/hooks`, `@/db` (sauf `import type` depuis `@/db/schema`), `@/lib/auth`, `@/lib/ai`, `@/lib/email`, `@/lib/notify`, `drizzle-orm`, `postgres`, `better-auth`, `@anthropic-ai/sdk`, `resend`, `@react-email/*` | recevant les données en paramètres. L'appelant (page, emplacement, service) lit la base ou le service, puis appelle la fonction pure. |
| `src/lib/**`, `src/db/**`, `src/components/**` | `@/features/*`, `@/app/*` | descendant le code partagé dans `lib` ou `components`, ou en le passant en props. |
| `src/features/**` | `@/app/*` | déplaçant le code dans `features` ou `lib`, ou en le passant en props depuis la page. |

Message à attendre : une **erreur** `no-restricted-imports` (`@typescript-eslint/no-restricted-imports` dans `src/lib/domain`) sur la ligne d'import, qui cite le module (`'drizzle-orm' import is restricted from being used…`) puis explique la règle. Elle bloque `pnpm lint`, le pre-commit et la CI.
Ne la fais jamais taire (`eslint-disable`) : corrige le sens de la dépendance.

## Clean Code (avertissement sur `src`, erreur sur `scripts/harness`)

| Règle | Seuil | Corrige en… |
| --- | --- | --- |
| `complexity` | ≤ 10 | extrayant des fonctions nommées |
| `max-depth` | ≤ 3 | retours anticipés (`if (!stage) return null`) |
| `max-params` | ≤ 4 | passant un objet de paramètres |
| `max-lines-per-function` | ≤ 50 lignes (80 pour un composant `.tsx`) | sous-fonctions, sous-composants |
| `max-lines` | ≤ 300 lignes par fichier | découpant le fichier |
| `no-nested-ternary` | aucun ternaire imbriqué | `if` ou table de correspondance |
| `eqeqeq` | `===` et `!==` | remplaçant `==` et `!=` |

## Où mettre un nouveau fichier

```
Ton code…
├─ calcule une règle métier sans I/O (avancement, retard, période) ?  → src/lib/domain/
├─ parle à un service (IA, e-mail, notification, session) ?          → src/lib/{ai,email,notify,auth}/
├─ affiche un bloc d'un écran ?                                       → src/features/<fonctionnalité>/
├─ sert à plusieurs fonctionnalités ?                                 → src/components/{shell,vb,bado}/
├─ déclare une route, une page, un layout ?                           → src/app/ (composition + requireRole)
├─ ajoute une table ou une colonne ?                                  → src/db/schema/ est figé : demande à ton humain
└─ teste un parcours dans le navigateur ?                             → e2e/
```

Le test unitaire vit à côté du fichier : `progress.ts` → `progress.test.ts`.
Le chemin n'est pas dans ton « Possède » : arrête-toi et demande, ne le crée pas.

## Glossaire : français → code

| Français | Code | Français | Code |
| --- | --- | --- | --- |
| onboardé | `onboardee` | brouillon | `draft` |
| parcours | `journey` | retour | `feedback` |
| étape | `stage` | relance | `reminder` |
| période | `period` | organigramme | `person`, `orgChart` |
| mission | `mission` | source | `sourceConnection`, `sourceItem` |
| livrable | `deliverable` | objectif | `objective` |
| référent | `referent` | équipe | `team` |
| buddy | `buddy` | contexte | `contextBlock` |

Identifiants en anglais, texte affiché en français (tutoiement, phrases courtes).

## Principes

- **KISS** : la solution la plus simple qui passe les tests. Pas d'abstraction pour un seul usage.
- **DRY** : une règle métier vit à un seul endroit, `src/lib/domain/`. Trois lignes répétées valent mieux qu'une mauvaise abstraction.
- **Noms** : tirés du glossaire. Une fonction = un verbe (`computeProgress`), un booléen = `is`/`has` (`isLate`).
- **Une fonction, une chose** : retours anticipés plutôt qu'imbrication, données en paramètres plutôt qu'état caché.
- **Server Components par défaut** : `"use client"` seulement pour l'interactivité.
- **Pas de code mort** : ni code commenté, ni import inutilisé, ni `TODO` sans ticket.
- **Craftsmanship** : laisse le code plus propre que tu ne l'as trouvé, dans tes fichiers « Possède » seulement.

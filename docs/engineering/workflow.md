# Cycle d'un ticket

Pour un humain comme pour un agent. Règles et garde-fous : [harness.md](harness.md).

```
choisir → prendre → TDD → commits → vérifier → open-pr → relecture → corrections → fusion squash → après la fusion
```

## 1. Choisir

- Un ticket ouvert, sans assigné, sans étiquette « en cours » ni « humain », statut Backlog ou Todo.
- P0 d'abord, puis P1, puis P2. Écarte ceux « Bloqué par » un ticket encore ouvert.
- Un seul ticket à la fois : limite de travail en cours = 1.
- Un doute : `node scripts/harness/bin/take-ticket.mjs <numéro> --dry-run`.

## 2. Prendre

```sh
node scripts/harness/bin/take-ticket.mjs <numéro>   # ou : pnpm ticket <numéro>
```

Copie de travail propre obligatoire. `take-ticket` :

1. lit le ticket : assignés, étiquettes, statut, branches liées, PR ouvertes, dépendances, corps ;
2. bloque sans rien modifier si le ticket est pris, bloqué, réservé aux humains ou en conflit de fichiers (détail : [harness.md](harness.md)) ;
3. t'assigne et pose « en cours » en une commande, puis relit : si quelqu'un s'est assigné au même moment, il se retire et s'arrête ;
4. passe le statut à In progress ;
5. crée la branche `<numéro>-<slug>` depuis `origin/main`, liée au ticket (panneau Development), puis bascule dessus ;
6. affiche la fiche : fichiers possédés, critères d'acceptation, section Tests, prochaines étapes.

Ticket déjà assigné à toi : reprise, rien n'est réassigné.

## 3. Coder en TDD

- Lis la doc Next 16.5 utile dans `node_modules/next/dist/docs/` : `proxy.ts` remplace `middleware.ts`, `cacheComponents` est activé.
- La section « Tests » du ticket est ta liste. Pour chaque ligne : test rouge → code minimal vert → refactor, **en Vitest**.
- Un fichier : `pnpm exec vitest run <fichier de test>`. Tout : `pnpm test`.
- Écran : remplis tes emplacements dans `src/features/<fonctionnalité>/`, jamais ceux des autres. `requireRole` sur chaque page.
- Test e2e : un seul parcours nominal par écran, écrit à la fin, lancé seul (`pnpm test:e2e e2e/<fichier>.spec.ts`) ; commence par `loginAs(...)` (`e2e/helpers/login.ts`) ; s'il modifie des données, `resetDb()` en `beforeAll`.
- Stratégie : [tests.md](tests.md). Où ranger un fichier : [architecture.md](architecture.md).

## 4. Commiter

- Petits commits sur ta branche, un pas TDD vert à la fois.
- Le hook pre-commit lance ESLint et les tests liés aux fichiers indexés. Il échoue : corrige, ne contourne pas.
- Seul le titre de la PR arrive sur `main` (fusion squash) : tes messages de commit servent à la relecture.

## 5. Vérifier : la définition de fini

```sh
pnpm lint && pnpm typecheck && pnpm test:coverage   # = pnpm verify
pnpm test:e2e e2e/<fichier>.spec.ts               # si le ticket a un écran : ton spec seulement
git fetch origin && git diff --stat origin/main   # uniquement des fichiers « Possède »
```

- [ ] lint, typecheck, Vitest et le spec Playwright du ticket passent (build et suite e2e complète : vérification périodique, voir `AGENTS.md`) ;
- [ ] captures d'écran prêtes pour chaque écran touché ;
- [ ] aucun fichier hors du ticket ;
- [ ] PR relisible en moins de 30 min, sinon découpe.

## 6. Ouvrir la PR

```sh
git fetch origin && git rebase origin/main
node scripts/harness/bin/open-pr.mjs   # ou : pnpm pr
```

- Options : `--title "<titre>"` (défaut : titre du ticket, 100 caractères max, pas de « WIP »), `--body-file <fichier>` (défaut : `.github/pull_request_template.md`), `--reviewer <login>` (répétable), `--draft`.
- `open-pr` refuse une branche en retard ou sans commit, signale les fichiers hors « Possède », garantit « Closes #n ».
- Le push passe par le hook pre-push (lint, typecheck, test) : plus de 2 min possibles. Agent : délai de 10 min.
- PR non brouillon : le ticket passe en In review. PR déjà ouverte : `open-pr` la réutilise.
- Complète la description : résumé, captures, cases cochées.

## 7. Relecture par quelqu'un d'autre

- Jamais l'auteur, jamais l'agent de l'auteur. Désigne un relecteur avec `--reviewer <login>`.
- Relecteur : `/pr-review <numéro>` (agent) ou `gh pr diff <numéro>`. Vérifie critères d'acceptation, tests, périmètre « Possède », sens des dépendances, captures.
- Publier la relecture (`gh pr review`) : seulement avec l'accord de l'humain relecteur.

## 8. Corrections

- Nouveaux commits sur la même branche, puis `git push` (le hook pre-push tourne).
- `main` a bougé : `git fetch origin && git rebase origin/main`, puis `git push --force-with-lease`.
- Réponds à chaque commentaire, puis redemande une relecture.

## 9. Fusion

- Par un humain, jamais par un agent : squash, après approbation par quelqu'un d'autre et CI verte (Build, Hygiène de PR).
- Le titre de la PR devient le commit sur `main`. « Closes #n » ferme le ticket ; `tickets.yml` retire « en cours ».

## 10. Après la fusion

```sh
git switch main && git pull
git branch -D <numéro>-<slug>   # -d refuse après un squash ; un agent demande confirmation
```

## Plusieurs agents en parallèle

- Un ticket par agent, une branche par ticket, une session par branche. Deux agents ne partagent jamais une branche.
- `take-ticket` refuse un ticket dont les fichiers « Possède » recoupent ceux d'un ticket « en cours » : chacun son périmètre.
- Un dossier ne porte qu'une branche à la fois : un worktree Git par agent. Garde le clone principal sur `main`, il ne sert qu'à prendre les tickets.

```sh
node scripts/harness/bin/take-ticket.mjs <numéro>   # dans le clone principal
git switch main                                     # libère la branche pour le worktree
git worktree add ../vb-<numéro> <numéro>-<slug>
```

- Dans `../vb-<numéro>` : `pnpm install`, copie ton `.env`, ouvre le dossier dans Claude Code et accepte la confiance du dossier.
- Une personne, plusieurs agents : `take-ticket` alerte au-delà d'un ticket assigné. Ne prends que ce que tu peux faire relire avant le gel de dimanche 13 h.
- Après la fusion, depuis le clone principal : `git worktree remove ../vb-<numéro>`, puis supprime la branche (étape 10).

## Limites connues

- Session Claude dans le cloud : pas d'accès GraphQL, `take-ticket` et `open-pr` échouent. Prends le ticket et ouvre la PR depuis un poste local.
- Rien n'est imposé côté GitHub tant que le propriétaire n'a pas activé les règles ([reglages-github.md](reglages-github.md)). Dépôt privé : la protection de branche demande GitHub Pro. Les hooks et la relecture croisée tiennent la ligne.
- Le passage en In progress peut échouer : avertissement seulement, l'étiquette « en cours » suffit.

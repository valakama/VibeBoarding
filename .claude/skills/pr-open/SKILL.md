---
name: pr-open
description: "Finalise le ticket et ouvre la PR. Vérifie la définition de fini (lint, typecheck, test, spec e2e du ticket), limite le diff aux fichiers du ticket, rebase sur origin/main, rédige la description d'après le modèle de PR, lance open-pr.mjs et demande un relecteur. Ne fusionne jamais. Déclencheurs : « ouvre la PR », « crée la pull request », « c'est fini, on envoie », « prépare la PR du ticket », « pousse et ouvre la PR »."
argument-hint: "[login du relecteur]"
---

# Ouvrir la PR

Un agent ouvre la PR. Un humain la fusionne. Jamais `gh pr merge`.

Relecteur fourni : $ARGUMENTS

## 1. Branche et copie propre

```bash
git branch --show-current
git status --short
```

- La branche doit s'appeler `<n>-<slug>`. Sinon : arrête-toi, lance /ticket.
- `git status --short` doit être vide. Sinon : termine le cycle /tdd et commite (message court en français, à l'impératif).

## 2. À jour avec main

```bash
git fetch origin
git rev-list --count HEAD..origin/main
```

- Résultat supérieur à 0 : `git rebase origin/main`.
- Conflit dans un fichier qui n'est pas à toi : arrête-toi, demande à l'utilisateur.
- Branche déjà poussée avant ce rebase : `git push --force-with-lease` (jamais `--force`).

## 3. Définition de fini

```bash
pnpm lint
pnpm typecheck
pnpm test:coverage --reporter=dot
pnpm test:e2e e2e/<fichier du ticket>.spec.ts --reporter=line   # si le ticket a un écran
```

- e2e : **seulement le spec du ticket**, avec un `pnpm dev` déjà lancé. Pas la suite complète.
- `pnpm build` et la suite e2e complète ne sont pas lancés à chaque PR : c'est la vérification périodique d'`AGENTS.md` (« Définition de fini »). Lance `pnpm build` seulement si tu as touché à la config Next, à `proxy.ts` ou à un `layout.tsx`.
- Ne lis que les échecs dans la sortie.
- Un échec : corrige (en TDD si c'est du comportement), commite, relance. Ne désactive aucune règle, aucun test.
- Chaque critère d'acceptation du ticket (`gh issue view <n>`) a son test. Le sous-agent test-reviewer est optionnel : lance-le seulement en cas de doute.

## 4. Périmètre

```bash
git diff --stat origin/main
```

- Chaque fichier listé figure dans la ligne « **Possède** » du ticket.
- Fichier figé modifié (`package.json`, `pnpm-lock.yaml`, `src/components/ui/**`, `src/db/schema/**`) : bloquant. Montre-le à l'utilisateur, retire la modification avec son accord.
- Autre fichier hors périmètre : demande à l'utilisateur. S'il reste, justifie-le dans « À savoir pour la relecture ». open-pr.mjs avertit aussi et ajoute une section « Fichiers hors périmètre ».
- Diff trop gros pour être relu en moins de 30 min : signale-le à l'utilisateur.

## 5. Description

Lis `.github/pull_request_template.md`. Écris la description dans un fichier HORS du dépôt (dossier temporaire du système) : un fichier ajouté au dépôt salit la copie de travail.

- `Closes #<n>` en première ligne.
- **Résumé** : deux ou trois phrases, le pourquoi.
- **Changements** : liste par fichier ou par bloc.
- **Captures** : obligatoires pour tout écran, une par état (vide, rempli, erreur). gh ne téléverse pas d'image : prends les captures et demande à l'utilisateur de les glisser dans la PR une fois créée.
- **Vérifié** : commandes lancées et résultat (lint, typecheck, test, spec e2e du ticket), vérifications manuelles.
- **À savoir pour la relecture** : choix discutables, fichiers hors périmètre, par où commencer.

## 6. Relecteur

Demande à l'utilisateur qui relit. Jamais l'auteur de la PR.

## 7. Ouvrir

```bash
node scripts/harness/bin/open-pr.mjs --body-file <fichier> --reviewer <login>
```

- Lance-la avec un délai d'exécution de 10 min (`timeout: 600000`) : le hook pre-push lance `pnpm lint`, `pnpm typecheck` et `pnpm test`, ça dépasse souvent 2 min.
- Hook en échec : corrige, commite, relance. Jamais `--no-verify`.
- Titre : celui du ticket par défaut. Sinon `--title "<titre>"` : 100 caractères maximum, sans « WIP ».
- Travail pas prêt à relire : ajoute `--draft`. Le ticket ne passe alors pas en In review.
- Le script refuse (branche en retard, aucun commit, copie non propre) : corrige la cause, relance.
- Session Claude dans le cloud : GraphQL n'y est pas accessible, le script échoue. Ouvre la PR depuis un poste local.

Le script pousse la branche, crée la PR (assignée à toi) ou réutilise celle déjà ouverte, et passe le ticket en In review si la PR n'est pas un brouillon.

## 8. Après

- Donne le lien de la PR à l'utilisateur.
- Suis la CI : `gh pr checks <numéro de PR>`. Rouge : corrige sur la branche, commite, `git push`.
- Rappelle la suite : fusion squash par un humain, après relecture par quelqu'un d'autre et CI verte.
- Ne lance jamais `gh pr merge`.

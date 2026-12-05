---
name: ticket
description: Prend le prochain ticket VibeBoarding prêt (dépendances fermées, aucun fichier en commun avec un ticket en cours), s'assigne, crée la branche puis développe jusqu'à la PR. À utiliser quand on tape /ticket, ou /ticket <numéro> pour un ticket précis.
---

# /ticket : prendre un ticket sans marcher sur les autres

Jusqu'à 5 personnes travaillent en parallèle. Chaque ticket liste ses fichiers dans sa section « Fichiers » (**Possède** : …) ; deux tickets en cours ne doivent jamais toucher les mêmes fichiers. Les règles complètes sont dans `AGENTS.md`.

Si un argument est donné (`/ticket 17`), sauter les étapes 2 et 3 pour ce numéro, mais faire quand même les vérifications de l'étape 3 (dépendances, recoupement de fichiers) et signaler tout problème avant de continuer.

## 1. Relever les fichiers des tickets en cours

```bash
gh issue list --state open --label "en cours" --limit 100 --json number,title,body,assignees
```

Pour chaque ticket, extraire la section `## Fichiers` (lignes « **Possède** : » ; chemins entre backticks, globs `**` compris). Noter qui y travaille.

## 2. Lister les candidats

```bash
gh issue list --state open --limit 200 --json number,title,body,labels,milestone
```

Garder les tickets **sans** label `en cours` **ni** `humain`. Les trier :
1. par priorité : `P0` > `P1` > `P2` ;
2. puis par milestone : « Vague 0 » < « Vague 1 » < « Vague 2 » < « Vague 3 » (numéro de vague croissant) ;
3. puis par numéro de ticket croissant.

## 3. Choisir le premier ticket prêt

Pour chaque candidat, dans l'ordre :
- **Dépendances** : lire la section `## Dépendances` et relever chaque « Bloqué par #n » (ou liste « #n, #m »). Vérifier que chacun est **fermé** : `gh issue view <n> --json state -q .state` doit valoir `CLOSED`. Les mentions de tickets humains facultatives (« facultatives », « en attendant ») ne bloquent pas.
- **Fichiers** : comparer sa section « Fichiers » à celles relevées à l'étape 1. Un recoupement = même fichier, ou un glob qui en couvre un autre (`src/features/missions/**` couvre `src/features/missions/list.tsx`).

Garder le **premier** qui passe les deux contrôles. S'il n'y en a aucun : le dire, expliquer pour les 3 premiers candidats ce qui bloque (dépendance ouverte ou fichier en conflit, et avec quel ticket), puis proposer de relire une PR ouverte (`gh pr list --state open`).

Annoncer le ticket choisi (numéro, titre, priorité, vague) avant de continuer.

## 4. Prendre le ticket et créer la branche

```bash
gh issue edit <n> --add-assignee @me --add-label "en cours"
git switch main && git pull --ff-only && git switch -c <n>-<slug>
```

`<slug>` : titre en minuscules, sans accents, mots séparés par des tirets, 3 à 5 mots (ex. `17-accueil-onboarde-entete`). Si l'arbre de travail n'est pas propre, s'arrêter et demander quoi faire.

## 5. Développer

1. Lire le ticket en entier : `gh issue view <n> --comments`.
2. Lire les planches citées dans `docs/maquette/` (sections « Maquette » du ticket).
3. Relire `AGENTS.md` (règles, glossaire, définition de fini) et la doc Next utile dans `node_modules/next/dist/docs/` (`proxy.ts`, `cacheComponents`…).
4. Coder **uniquement dans les fichiers listés** par le ticket. Fichiers figés : `package.json`, lockfile, `src/components/ui/**`, `src/db/schema/**`.
5. Vérifier la définition de fini :
   ```bash
   pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
   git diff --stat origin/main   # aucun fichier hors du ticket
   ```
   Prendre des captures d'écran de chaque écran touché (par exemple avec Playwright).

## 6. Ouvrir la PR

```bash
git fetch origin && git rebase origin/main
git push -u origin <n>-<slug>
gh pr create --base main --title "<titre du ticket>" --body "Closes #<n>

<résumé, captures d'écran, comment tester>"
```

La PR est relue par quelqu'un d'autre puis fusionnée en **squash**. À la fusion, retirer le label : `gh issue edit <n> --remove-label "en cours"`.

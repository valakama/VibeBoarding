---
name: ticket
description: "Prend un ticket GitHub (issue) et le mène jusqu'à la PR. Sans numéro, choisit le prochain ticket libre (priorité, dépendances fermées, fichiers sans conflit). Prend le ticket uniquement avec take-ticket.mjs, lit le ticket et ses maquettes, code en TDD, finit avec /pr-open. Déclencheurs : « prends le ticket 12 », « je commence l'issue 7 », « attaque le #9 », « donne-moi un ticket », « je prends quoi maintenant ? », « quel est le prochain ticket ? »."
argument-hint: "[numéro]"
---

# Prendre un ticket

Une branche = un ticket. Tu ne touches qu'aux fichiers « Possède » du ticket.

Numéro fourni : $ARGUMENTS

## 1. Repérer les tickets en cours

```bash
gh issue list --label "en cours" --state open --json number,title,body
```

Pour chaque ticket, relève la ligne « **Possède** : … » de sa section « ## Fichiers ». Ces fichiers sont pris : tu n'y touches pas.

## 2. Choisir le ticket

Numéro fourni : passe à l'étape 3.

Sinon, liste les tickets ouverts :

```bash
gh issue list --state open --limit 200 --json number,title,labels,milestone,body
```

- Écarte ceux qui ont l'étiquette « en cours » ou « humain ».
- Trie par priorité P0 > P1 > P2, puis par milestone.
- Garde le premier qui remplit les deux conditions :
  - chaque « Bloqué par #n » de sa section « ## Dépendances » est fermé (`gh issue view <n> --json state`) ;
  - ses fichiers « Possède » ne recoupent aucun ticket en cours (étape 1).
- Aucun candidat : dis-le, et propose de relire une PR ouverte avec /pr-review.

Annonce le ticket retenu (numéro, titre, priorité, pourquoi lui) avant de le prendre.

## 3. Prendre le ticket

Uniquement par le script. Jamais à la main : ni `gh issue edit`, ni `git checkout -b`, ni `git switch -c`.

```bash
node scripts/harness/bin/take-ticket.mjs <n>
```

- L'utilisateur hésite : lance d'abord `node scripts/harness/bin/take-ticket.mjs <n> --dry-run`, montre la sortie, attends son feu vert.
- Copie de travail non commitée : le script refuse. Demande à l'utilisateur quoi faire de ses modifications. Ne jette rien.
- Le script BLOQUE : ne contourne pas. Explique le blocage en une phrase (fermé, assigné à quelqu'un d'autre, « en cours », branche ou PR déjà liée, « humain », bloqué par #n encore ouvert, fichiers en conflit avec un ticket en cours) et propose un autre ticket (retour à l'étape 2).
- Déjà assigné à toi : c'est une reprise, continue.
- Alerte de limite de travail en cours (un autre ticket ouvert t'est assigné) : signale-la et propose de finir l'autre d'abord.
- Session Claude dans le cloud : GraphQL n'y est pas accessible, le script échoue. Prends le ticket depuis un poste local.

En cas de succès, le script t'assigne le ticket, pose « en cours », passe le statut à In progress, crée la branche `<n>-<slug>` depuis origin/main et bascule dessus. Il affiche la fiche du ticket : garde-la.

## 4. Lire avant de coder

```bash
gh issue view <n> --comments
```

- Relève : fichiers « Possède », critères d'acceptation, section « ## Tests ».
- Ouvre les planches du ticket dans `docs/maquette/`.
- Relis `AGENTS.md`.
- Lis la doc Next utile dans `node_modules/next/dist/docs/` : `proxy.ts` remplace `middleware.ts`, `cacheComponents` est activé.
- Lis le code que tu vas appeler sans le modifier (s'il existe déjà) : `src/lib/domain/`, `src/lib/auth/session.ts` (`requireUser`, `requireRole`), `src/db/schema/`.

## 5. Coder en TDD

Lance /tdd. La liste de tests part des critères d'acceptation et de la section « ## Tests ».

- Ne modifie que les fichiers « Possède ». Besoin d'un autre fichier : arrête-toi et demande à l'utilisateur.
- Fichiers figés, jamais modifiés : `package.json`, `pnpm-lock.yaml`, `src/components/ui/**`, `src/db/schema/**`.
- Écran : un fichier par bloc dans `src/features/<fonctionnalité>/`. Remplis tes emplacements, jamais ceux des autres.
- Chaque page appelle `requireRole`.
- Vérifie ton périmètre régulièrement :

```bash
git diff --stat origin/main
```

## 6. Finir

Lance /pr-open. Il vérifie la définition de fini et ouvre la PR avec `Closes #<n>`.

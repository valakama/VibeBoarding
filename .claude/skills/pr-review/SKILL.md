---
name: pr-review
description: "Relit la PR d'un collègue : diff, CI, ticket lié, critères d'acceptation couverts par des tests, fichiers hors périmètre, architecture, Clean Code. Lance en parallèle les sous-agents test-reviewer et architecture-reviewer, classe les remarques (Bloquant, À corriger, Suggestion) avec fichier:ligne et ne publie la relecture qu'après ton accord. Ne fusionne jamais. Déclencheurs : « relis la PR 14 », « review la PR », « tu peux relire #21 ? », « fais la relecture », « qu'est-ce qui attend une relecture ? »."
argument-hint: "<numéro de PR>"
---

# Relire une PR

Tu relis la PR d'un collègue. Tu ne modifies aucun fichier. Tu ne fusionnes jamais.

Numéro fourni : $ARGUMENTS

## 1. Choisir la PR

Pas de numéro :

```bash
gh pr list --state open --json number,title,author,isDraft,headRefName
gh api user --jq .login
```

Propose une PR non brouillon dont tu n'es pas l'auteur.

## 2. Rassembler

```bash
gh pr view <n> --comments
gh pr diff <n>
gh pr diff <n> --name-only
gh pr checks <n>
gh issue view <t> --comments
```

- `<t>` : le ticket du « Closes #t » de la description.
- Relève dans le ticket : fichiers « Possède », critères d'acceptation, section « ## Tests ».
- Ne bascule pas sur la branche de la PR : tu relis le diff et la CI.

## 3. Lancer les sous-agents

En parallèle, dans un seul message :

- test-reviewer : « PR <n>, ticket <t> » ;
- architecture-reviewer : « PR <n>, ticket <t> ».

Pendant ce temps, fais l'étape 4. Vérifie chaque remarque des sous-agents dans le diff avant de la garder.

## 4. Vérifier

- **CI** : `gh pr checks` tout vert. Rouge : Bloquant.
- **Critères d'acceptation** : chaque case a un test qui la couvre (fichier:ligne). Critère sans test : Bloquant.
- **Périmètre** : chaque fichier de `gh pr diff <n> --name-only` est dans « Possède ». Fichier figé (`package.json`, `pnpm-lock.yaml`, `src/components/ui/**`, `src/db/schema/**`) ou fichier d'un autre ticket : Bloquant.
- **Architecture** : app → features → lib → db ; `src/lib/domain/` reste pur ; `requireRole` sur chaque page.
- **Clean Code** : fonctions courtes, noms explicites, pas de duplication, pas d'abstraction spéculative.
- **Hygiène** : titre de 100 caractères maximum sans « WIP », `Closes #<t>`, branche `<t>-<slug>`, captures pour tout écran, PR relisible en moins de 30 min.

## 5. Classer

- **Bloquant** : empêche la fusion. Critère non testé, test qui ne protège rien, CI rouge, dépendance interdite, page sans `requireRole`, fichier figé ou d'un autre ticket.
- **À corriger** : à faire dans cette PR. Nom flou, duplication, fonction trop longue, test fragile.
- **Suggestion** : facultatif.

Format de chaque remarque : `fichier:ligne` — problème — correction proposée.

## 6. Brouillon

Écris la relecture dans un fichier HORS du dépôt (dossier temporaire du système) :

1. Verdict en une phrase.
2. Bloquant, puis À corriger, puis Suggestion.
3. Ce qui est bien fait, en une ligne.

Verdict proposé :

- au moins un Bloquant : `--request-changes` ;
- sinon : `--approve` (les remarques restent dans le corps) ou `--comment`, au choix de l'utilisateur.

Montre le brouillon COMPLET à l'utilisateur. Attends son accord explicite.

## 7. Publier, après accord seulement

Une seule de ces commandes :

```bash
gh pr review <n> --request-changes --body-file <fichier>
gh pr review <n> --approve --body-file <fichier>
gh pr review <n> --comment --body-file <fichier>
```

- Claude Code redemande confirmation avant `gh pr review` : c'est voulu.
- Tu es l'auteur de la PR : ne l'approuve pas, signale-le.
- Ne lance jamais `gh pr merge` : la fusion squash revient à un humain, CI verte.

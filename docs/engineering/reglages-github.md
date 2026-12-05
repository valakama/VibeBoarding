# Réglages GitHub

Checklist pour le propriétaire du dépôt (@valakama), puis pour chaque membre. À faire avant que l'équipe prenne des tickets.

## 1. Settings → General → Pull Requests (propriétaire)

- [ ] Coche **Allow squash merging**, décoche **Allow merge commits** et **Allow rebase merging** : fusion squash uniquement.
- [ ] Sous Allow squash merging, **Default commit message** : **Pull request title**. Le titre de la PR devient le commit sur `main`.
- [ ] Coche **Always suggest updating pull request branches**.
- [ ] Coche **Automatically delete head branches** : les branches fusionnées disparaissent.

## 2. Protéger `main`

### Avec GitHub Pro (dépôt privé d'un compte personnel)

Settings → Rules → Rulesets → New ruleset → New branch ruleset :

- [ ] Nom : `main`. Enforcement status : **Active**. Target branches : **Include default branch**.
- [ ] **Restrict deletions**.
- [ ] **Block force pushes**.
- [ ] **Require a pull request before merging** :
  - [ ] Required approvals : **1** ;
  - [ ] **Dismiss stale pull request approvals when new commits are pushed** ;
  - [ ] Allowed merge methods : **Squash**.
- [ ] **Require status checks to pass** : ajoute **Build** et **Hygiène de PR**. Un check n'apparaît dans la liste qu'après avoir tourné une fois sur une PR.

### Sans GitHub Pro

La protection de branche n'est pas disponible sur un dépôt privé de compte gratuit. Règle d'équipe à la place :

- Aucune fusion sans approbation par quelqu'un d'autre que l'auteur, et sans CI verte (Build, Hygiène de PR).
- Fusion squash uniquement, faite par un humain.
- Les hooks Git et les hooks Claude Code restent la première barrière : chaque membre doit les activer (section 3).

## 3. Chaque membre

- [ ] Connecte `gh` à GitHub :

  ```sh
  gh auth login
  ```

- [ ] Vérifie ton poste et active les hooks Git :

  ```sh
  node scripts/harness/bin/doctor.mjs --fix
  ```

  `doctor` vérifie Node ≥ 22.12 (26 en CI), les dépendances, ton identité Git, les hooks Git, `gh` installé et connecté, l'étiquette « en cours » et les statuts In progress et In review. Corrige tout ce qu'il signale.
- [ ] Ouvre le dépôt dans Claude Code et **accepte la confiance du dossier**. Sinon les hooks Claude ne tournent pas.
- [ ] Lis [harness.md](harness.md) et [workflow.md](workflow.md).

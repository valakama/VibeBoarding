@AGENTS.md
@docs/engineering/harness.md

## Notes propres à Claude Code

- Skills : `/ticket` pour prendre un ticket, `/tdd` pour coder en TDD, `/pr-open` pour ouvrir la PR, `/pr-review` pour relire la PR d'un autre.
- Sous-agents en lecture seule : `test-reviewer` (qualité des tests) et `architecture-reviewer` (sens des dépendances, périmètre). Sers-t'en pour vérifier une branche avant `/pr-open` et pendant `/pr-review`.
- Les hooks de `.claude/settings.json` ne tournent qu'après acceptation de la confiance du dossier. Aucun rappel du harness en début de session = hooks inactifs : signale-le à ton humain.
- Lance `node scripts/harness/bin/open-pr.mjs` avec un délai de 10 min (600000 ms) : le hook pre-push dépasse souvent 2 min.
- Ne modifie jamais `.claude/settings.json` pour lever un garde-fou. Un refus : explique à ton humain ce que tu voulais faire.
- Session dans le cloud : `take-ticket` et `open-pr` échouent (pas de GraphQL). Demande à ton humain de les lancer depuis son poste.

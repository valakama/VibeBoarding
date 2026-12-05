# Atelier du prompt de génération (ticket #15)

Sert à mettre au point le prompt de génération du parcours **sans passer par l'app**. Le moteur (`../generate.ts`) utilise `../prompt.ts` : après avoir retouché `prompt-systeme.md`, recopier le texte dans `prompt.ts` (les deux doivent rester identiques) et réutiliser le même schéma que `../schema.ts`.

| Fichier | Rôle |
|---|---|
| `prompt-systeme.md` | Consignes données à l'IA (copie lisible de `../prompt.ts`) |
| `contexte-michel.md` | Cas de test : Nébula et le profil de Michel, au format que le moteur produira (Markdown, un identifiant par élément) |
| `essai.mjs` | Appel réel à l'API avec format de sortie imposé, affichage lisible et contrôles automatiques |
| `sorties/` | Réponse de chaque essai, ignorée par git |

## Tester sans code

- **claude.ai** : nouvelle conversation, coller `prompt-systeme.md` puis `contexte-michel.md` dans le même message. Résultat indicatif : claude.ai ajoute ses propres consignes et n'impose pas le format.
- **Workbench de la Console Anthropic** : modèle `claude-opus-5-5`, le prompt en consigne système, le contexte en message.

## Tester par l'API

1. Un identifiant : `ANTHROPIC_API_KEY=…` dans `.env.local`, ou `ant auth login` (CLI : `brew install anthropics/tap/ant`).
2. Depuis la racine du projet :

```bash
node src/features/generation/prompt-lab/essai.mjs
```

Compter 30 à 90 s et environ 0,15 $ par essai. Le script signale : identifiant inventé, prérequis dans le mauvais ordre, période en double, objectif incohérent ou non servi, « pourquoi » qui recopie le profil, nombre de missions hors fourchette.

## Ce qu'il faut regarder à la main

- Les missions sont concrètes et on sait quand elles sont finies.
- Rien n'enseigne à Michel ce qu'il sait déjà (React, TypeScript, Playwright).
- Ses objectifs à trois mois sont servis (architecture, fonctionnalité v2, référent accessibilité).
- Le process de Nébula est respecté (accès via Karim, deux revues, démo du vendredi).
- Les « pourquoi » aident le manager sans révéler le profil.
- Tutoiement, phrases courtes, pas d'émoji.

## Écarts connus avec le seed

Le cas de test est un jeu d'essai indépendant de `src/db/seed/` : le seed appelle la développeuse front « Lucie Perrin » (ici « Lucie Moreau ») et donne Yanis Roux comme buddy à Michel. Le moteur lira le contexte réel depuis la base ; ce fichier ne sert qu'à régler le prompt.

## Résultat du dernier essai (Claude Opus 5.5, effort `medium`)

11 missions sur 5 étapes, aucun problème détecté par les contrôles, 44 s, environ 0,12 $. Points à surveiller : les rituels de l'équipe (daily, démo) n'ont pas toujours leur mission, et l'équipe Marketing manque parfois aux rencontres métier.

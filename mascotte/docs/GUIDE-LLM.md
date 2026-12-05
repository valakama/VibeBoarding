# Guide pour modifier Bado (humains et LLM)

Ce guide est écrit pour qu'un LLM puisse modifier une image ou une animation de Bado sans casser le personnage. Lire d'abord les **invariants**, puis la recette qui correspond à la demande.

## Règle d'or

Il n'y a que **deux fichiers sources** :

| Quoi | Fichier |
|---|---|
| Le dessin (formes, couleurs, expressions, compositions) | `src/bado.py` |
| Le mouvement (toutes les animations) | `animations/bado.css` |

**Ne jamais éditer à la main** `assets/**`, `animations/demo.html`, `animations/bado-animations.*` : ils sont régénérés et toute modification directe sera écrasée. Après chaque modification d'une source :

```bash
cd mascotte && python3 src/build.py
```

## Invariants (ne pas enfreindre sans demande explicite)

1. Corps en **un seul aplat** `CORAL = #EC5638`. Pas de dégradé, pas de contour, pas d'autre couleur.
2. **Fente du cordon** toujours présente (`SLOT`), couleur = couleur du fond.
3. **Pas de membres ni d'accessoire.** Seule exception : la bosse `nub` de l'état `pointe`.
4. Yeux = blanc + pupille `INK`. Les émotions passent par les yeux, la bouche et la silhouette.
5. Bado est **posé au sol** : pivot des animations en bas-centre (`transform-origin: 50% 100%`).
6. **L'énergie suit l'émotion** : pas de rebond pour `encouragement`, `repos`, `reflexion`.
7. Toute nouvelle animation doit être neutralisée dans le bloc `@media (prefers-reduced-motion: reduce)`.
8. Ton des textes : coach pro, **tutoiement**, jamais infantilisant, jamais culpabilisant.

## Recettes

### Changer une couleur

Modifier la constante dans `src/bado.py` (`CORAL`, `INK`, `WHITE`, `NIGHT`, `PALE`), puis reporter la valeur dans `docs/IDENTITE.md` (tableau Palette). Les rayons et points de `bravo` / `reflexion` utilisent aussi `CORAL`.

### Modifier une expression existante

Dans `face(state)` de `src/bado.py`, la branche de l'état :
- position du regard : arguments `px, py` de `eye(x, y, px, py)` (décalage de la pupille en unités du viewBox, garder |px| ≤ 5 et |py| ≤ 5 pour rester dans le blanc de rayon 12) ;
- bouche : le `d` du `<path class="mouth">`, centré sur `MOUTH = (100, 126)` ;
- inclinaison du corps : `STATIC_TILT[state]`.

Mettre à jour le tableau « Expression par état » de `docs/ANATOMIE.md`.

### Ajouter un nouvel état (ex. `surprise`)

1. `src/bado.py` : ajouter une branche `elif state == "surprise":` dans `face()` (yeux + `<… class="mouth">`), éventuellement une entrée `STATIC_TILT`, et ajouter `"surprise"` à `STATES` (ou `EXTRA_STATES` s'il n'est pas un état principal).
2. `animations/bado.css` : ajouter `.s-surprise .root { animation: bado-surprise … }` et son `@keyframes bado-surprise`.
3. `src/build.py` : ajouter un libellé dans `LABELS` (page de démo).
4. Docs : ligne dans `docs/IDENTITE.md` (tableau des états), `docs/ANATOMIE.md` et `docs/ANIMATIONS.md`.
5. `python3 src/build.py`, puis vérifier `assets/png/bado-surprise.png` et `animations/demo.html`.

### Modifier une animation

Dans `animations/bado.css`, trouver le bloc commenté de l'état (`/* ---------- 3. Bravo … */`). Ajuster :
- la durée dans la ligne `animation:` (ex. `1.8s`) ;
- l'amplitude dans les `@keyframes` (`translateY`, `scale(x, y)`, `rotate`) ;
- squash and stretch : garder un produit `x × y` proche de 1 (ex. `1.16 × 0.84`) pour conserver le volume.

Puis `python3 src/build.py` (les SVG animés embarquent le CSS) et mettre à jour `docs/ANIMATIONS.md`.

### Ajouter une animation d'interface ou de com

1. Ajouter la classe et ses `@keyframes` dans `animations/bado.css` (section Interface ou Site et com), préfixe `bado-` pour le nom des keyframes.
2. L'ajouter à la liste du bloc `prefers-reduced-motion`.
3. Si elle a besoin d'une composition (comme `lanyard()` ou `crowd()`), écrire une fonction dans `src/bado.py` qui renvoie un SVG et accepte `style=""`.
4. L'ajouter à `src/build.py` : export dans `assets/animated/` et tuile dans la page de démo.
5. Documenter dans `docs/ANIMATIONS.md`.

### Exporter une nouvelle taille ou un nouveau format

Dans `src/build.py`, section PNG : appeler `png("<source>.svg", "<sortie>.png", largeur)`. Pour un avatar, partir de `bado-avatar.svg` (recadré serré, lisible dès 24 px).

### Régénérer la vidéo de démo

Voir le README (3 commandes). Les scènes sont dans `src/video/scenes.py` : une entrée `SCENES.append((durée_en_s, html))` par scène.

## Vérifier son travail

- `python3 src/build.py` ne doit afficher aucune erreur.
- Chaque SVG doit être du XML valide :
  `for f in assets/svg/*.svg assets/animated/*.svg; do python3 -c "import sys,xml.dom.minidom as m;m.parse(sys.argv[1])" "$f" || echo "KO $f"; done`
- Regarder les PNG générés (`assets/png/`), et ouvrir `animations/demo.html` dans un navigateur pour le mouvement.
- Relire les invariants.

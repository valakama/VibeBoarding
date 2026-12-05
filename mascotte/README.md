# Bado, la mascotte de VibeBoarding

Bado est le badge du premier jour devenu personnage : un aplat corail, une fente de cordon en haut, deux gros yeux, pas de membres. Il guide le nouvel arrivant dans l'app et porte la marque sur le site et la com.

![Bado](assets/png/bado-accueil.png)

## Par où commencer

| Je veux… | Fichier |
|---|---|
| Comprendre qui est Bado (ton, rôle, règles) | [docs/IDENTITE.md](docs/IDENTITE.md) |
| Modifier un dessin ou une animation (humain ou LLM) | [docs/GUIDE-LLM.md](docs/GUIDE-LLM.md) |
| Connaître la géométrie exacte et la structure SVG | [docs/ANATOMIE.md](docs/ANATOMIE.md) |
| Voir le catalogue des animations | [docs/ANIMATIONS.md](docs/ANIMATIONS.md) |
| Savoir pourquoi ce personnage | [docs/HISTORIQUE.md](docs/HISTORIQUE.md) |
| Voir toutes les animations en vrai | ouvrir [animations/demo.html](animations/demo.html) dans un navigateur |
| Montrer la mascotte | [animations/bado-animations.mp4](animations/bado-animations.mp4) (30 s) ou [.gif](animations/bado-animations.gif) |

## Contenu du dossier

```
mascotte/
├── README.md                 ce fichier
├── docs/                     documentation (identité, anatomie, animations, guide LLM, historique)
├── src/
│   ├── bado.py               SOURCE DU DESSIN : géométrie, palette, états, compositions
│   ├── build.py              régénère assets/, animations/demo.html et les icônes de l'app (../src/app/)
│   └── video/                pipeline de la vidéo de démo (scènes HTML → images → MP4/GIF)
├── animations/
│   ├── bado.css              SOURCE DU MOUVEMENT : toutes les animations CSS
│   ├── demo.html             page de démo générée (ne pas éditer à la main)
│   ├── bado-animations.mp4   vidéo de démo générée
│   └── bado-animations.gif   GIF de démo généré
└── assets/                   tout est généré par src/build.py (ne pas éditer à la main)
    ├── svg/                  SVG statiques : états, stickers, fond sombre, avatar, silhouette, compositions
    ├── animated/             SVG animés autonomes (CSS embarqué), utilisables dans <img>
    └── png/                  exports PNG (états 512 px, avatar 32/64/180/512 px, stickers…)
```

Deux fichiers sources seulement : **`src/bado.py`** (le dessin) et **`animations/bado.css`** (le mouvement). Tout le reste est généré.

## Régénérer

Depuis le dossier `mascotte/` :

```bash
python3 src/build.py
```

Prérequis : Python 3 (sans dépendance), et `rsvg-convert` pour les PNG (`brew install librsvg`). Sans lui, les PNG sont ignorés et le reste est généré.

Pour la vidéo (macOS, Chromium ou Chrome requis) :

```bash
python3 src/video/scenes.py
```

```bash
node src/video/capture.mjs
```

```bash
swiftc -O src/video/encode.swift -o src/video/build/encode && src/video/build/encode src/video/build/frames animations/bado-animations.mp4 animations/bado-animations.gif 90 400
```

`CHROME=/chemin/vers/chrome` permet d'utiliser un autre navigateur que `/Applications/Chromium.app`.

## Intégrer dans l'app

- **Image fixe** : `assets/svg/bado-<état>.svg` dans un `<img>`.
- **Animation simple** : `assets/animated/bado-<état>.svg` dans un `<img>` (le CSS est embarqué).
- **Animation pilotée** (changer d'état, suivre le curseur) : SVG inline produit par `bado()` + `animations/bado.css`, avec la classe `s-<état>` sur le `<svg>`. Voir le script en bas de `animations/demo.html`.

États : `accueil`, `pointe` (Montre), `bravo`, `encouragement`, `reflexion`, `repos`, et `lost` pour la page 404.

## Icônes et logo

Deux marques distinctes, avec une règle simple : **le visage de Bado pour l'icône (hors de l'interface), jamais de visage dans l'interface**. Dans l'app, Bado n'apparaît qu'aux moments clés (voir [docs/IDENTITE.md](docs/IDENTITE.md)) ; le logo affiché en permanence est donc sa silhouette, sans yeux ni bouche.

| Usage | Fichier | Rendu |
|---|---|---|
| Favicon (onglet du navigateur) | `src/app/icon.svg` + `src/app/favicon.ico` (16/32/48) | Bado Accueil entier, fente percée, fond transparent |
| Icône iOS (écran d'accueil) | `src/app/apple-icon.png` (180 px) | Bado Accueil sur fond blanc |
| Logo dans l'interface (en-tête, sidebar, écran de connexion) | [`assets/svg/bado-logo.svg`](assets/svg/bado-logo.svg) | Silhouette corail, fente percée, sans visage |

Les fichiers de `src/app/` sont écrits par `python3 src/build.py` : Next les détecte seul et génère les balises `<link rel="icon">` et `<link rel="apple-touch-icon">`. Rien à ajouter dans `layout.tsx`. Les sources sont `icon()` et `logo()` dans [`src/bado.py`](src/bado.py).

La fente est un vrai trou (`fill-rule="evenodd"`) : elle prend la couleur de ce qu'il y a derrière, donc le même fichier marche sur fond clair et sur fond sombre.

### Utiliser le logo dans l'app

Copier `assets/svg/bado-logo.svg` dans `public/` (ou importer le SVG), puis :

```tsx
<a href="/" className="flex items-center gap-2">
  <img src="/bado-logo.svg" alt="" className="h-6 w-auto" />
  <span className="font-semibold tracking-tight">VibeBoarding</span>
</a>
```

- Hauteur conseillée : 20 à 32 px (en dessous, la fente ne se lit plus).
- `alt=""` quand le nom « VibeBoarding » est écrit à côté ; sinon `alt="VibeBoarding"`.
- Toujours en corail `#EC5638`, ne pas recolorer ni ajouter de visage.

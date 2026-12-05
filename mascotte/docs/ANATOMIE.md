# Anatomie de Bado (géométrie et structure SVG)

Source : [`src/bado.py`](../src/bado.py). Toutes les valeurs ci-dessous y sont définies ; ce document les explique.

## Repère

- `viewBox="0 0 200 200"`, origine en haut à gauche, y vers le bas.
- Bado est **centré en x = 100** et **posé au sol à y ≈ 176** (bas des ondulations à y = 174 + 10 de creux).
- Ombre au sol : ellipse `cx=100 cy=186 rx=46 ry=5`, encre à 8 % d'opacité.
- Recadrage serré pour avatars / favicons : `TIGHT_VIEWBOX = "48 36 104 146"`.

## Corps (`BODY_PATH`)

```
M56 174 Q52 120 54 74 Q55 44 82 42 L118 42 Q145 44 146 74 Q148 120 144 174 + bas ondulé + Z
```

- Haut : bord droit de x = 82 à 118 à y = 42, coins arrondis jusqu'à y = 74.
- Flancs légèrement bombés (contrôles à x = 52 et x = 148).
- Bas : `scallop_bottom(56, 144, 174, 4)`, 4 bosses de 22 px de large, 10 px de creux.

## Fente du cordon (`SLOT`)

`rect x=86 y=54 width=28 height=8 rx=4`. Sa couleur = couleur du fond (`slot=`). C'est la signature : ne jamais la supprimer.

## Visage

| Élément | Valeur |
|---|---|
| Yeux (centres) | gauche `(84, 104)`, droit `(116, 104)` |
| Rayon blanc / pupille | 12 / 6,5 (bravo : 13 / 7) |
| Bouche (centre) | `(100, 126)` |
| Bosse « main » (Montre) | ellipse `cx=152 cy=128 rx=17 ry=10`, rotation −18° |

### Expression par état (décalage des pupilles `(px, py)` et bouche)

| État | Pupilles | Bouche | Particularité |
|---|---|---|---|
| `accueil` | (1, 1) | sourire `Q` | — |
| `pointe` | (5, 0) | sourire décalé à droite | bosse « main », inclinaison 7° |
| `bravo` | (0, −1), yeux plus grands | bouche ouverte pleine | 4 rayons corail autour (`.rays`) |
| `encouragement` | (0, 2) | petit sourire | paupières corail tombantes vers l'extérieur, inclinaison −3° |
| `reflexion` | (4, −5) | point rond | trois points en haut à droite (`.dots`), inclinaison 5° |
| `repos` | — | petit arc | yeux fermés (arcs encre, épaisseur 3,4) |
| `lost` | (−4, 0) | arc inversé | — |

Inclinaisons statiques : `STATIC_TILT`, rotations autour du point au sol `(100, 176)`.

## Structure SVG produite par `bado()`

```html
<svg class="bado s-<état>" viewBox="0 0 200 200">
  <style>…</style>                      <!-- seulement dans assets/animated/ -->
  <ellipse class="shadow"/>              <!-- optionnelle (shadow=False) -->
  <g class="rays">…</g>                  <!-- bravo -->
  <g class="dots">…</g>                  <!-- reflexion -->
  <g class="root">                       <!-- ANIMÉ : sauts, balancements, respiration -->
    <g transform="rotate(…)">            <!-- inclinaison statique : NE PAS animer -->
      <g class="body">
        <g class="nub">…</g>             <!-- pointe : bosse « main » (animée) -->
        <path d="BODY_PATH"/>
        <rect …/>                        <!-- fente -->
        <rect class="gauge"/>            <!-- option gauge=True -->
      </g>
      <g class="face">
        <g class="eye blink">            <!-- clignement -->
          <circle/>                      <!-- blanc -->
          <g class="pupil"><circle/></g> <!-- pupille (balayage, suivi du curseur) -->
          <path/>                        <!-- paupière (encouragement) -->
        </g>
        … second œil …
        <path class="mouth"/>
      </g>
    </g>
  </g>
</svg>
```

Pourquoi deux groupes (`.root` puis `<g transform>`) : une animation CSS `transform` **remplace** l'attribut `transform` du même élément. L'inclinaison statique est donc sur un groupe enfant, et l'animation sur `.root`.

## Paramètres de `bado()`

| Paramètre | Effet |
|---|---|
| `state` | un des états ci-dessus |
| `cls` | classes CSS ajoutées au `<svg>` (ex. `"s-bravo"` pour l'animation) |
| `slot` | couleur de la fente (= couleur du fond) |
| `sticker` | liseré blanc de 12 px autour du corps (stickers Slack/Teams) |
| `gauge` | ajoute la jauge dans la fente (`rect.gauge`) |
| `pupil_attr` | attribut brut sur `<g class="pupil">` (ex. `data-follow` pour le suivi du curseur) |
| `shadow` | ombre au sol |
| `style` | CSS à embarquer dans un `<style>` (SVG animé autonome) |
| `viewbox` | `"0 0 200 200"` par défaut, `TIGHT_VIEWBOX` pour l'avatar |
| `size` | largeur/hauteur en px (sinon `100%`) |

## Compositions

| Fonction | viewBox | Contenu |
|---|---|---|
| `silhouette()` | `TIGHT_VIEWBOX` | corps + fente, encre, pas de visage |
| `lanyard()` | `0 0 200 230` | cordon en V (nuit) + attache grise + Bado décalé de −8 en y, dans `<g class="swing">` |
| `crowd()` | `0 0 660 200` | 5 `mini()` pâles (x = 10 + i·100, échelle 0,6, pupilles `.look`) + Bado dans `<g class="newcomer">` (translate 520,50 ; échelle 0,68) |
| `mini()` | — | badge simplifié : corps, fente, yeux, pupilles dans un groupe de classe donnée |

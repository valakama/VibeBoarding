# PulseBrain — Design system

Personnalité : **outil de précision** (voir [PRODUCT.md](PRODUCT.md)).
Valeurs exactes : [tokens.css](tokens.css). Ce document dit *quoi* utiliser et *pourquoi*.

Principe directeur : **la hiérarchie vient de la typographie et de l'espace, pas des boîtes. La chaleur vient de la matière (pierre, abricot, sauge) et des référents, pas de la décoration.**
Test : en niveaux de gris, un écran PulseBrain doit rester parfaitement lisible et hiérarchisé.

---

## 1. Couleur

### Précision + chaleur
La structure reste celle d'un outil de précision (neutres, filets, une action par écran). La chaleur vient de trois sources, dosées :
1. **Des neutres « pierre »**, gris légèrement chauds (`--pb-surface-1` `#FAF9F7`, encre `#1C1917`). Pas de slate bleuté, pas de beige crème franc.
2. **Deux teintes douces** : **Abricot** (`#FDE7D7`) pour l'accueil et les bulles d'Alma, **Sauge** (`#1F5F5B` / clair `#DCE8E3`) pour l'humain, les référents et Noé.
3. **Les référents Alma et Noé** (§ 8).

### Rôles
| Couleur | Rôle | Limite |
|---|---|---|
| **Signal** `#D63B0A` | action principale, étape en cours | une action primaire par écran |
| **Sauge** `#1F5F5B` | second accent : jalons atteints, liens vers des personnes | jamais pour une action primaire |
| **Abricot** `#FDE7D7` | zones d'accueil, bulles d'Alma, avatars | texte dessus en `--pb-ink` / `--pb-ink-2` uniquement |
| **Corail clair** `#FBDDD4` | fond du menu latéral ; actif `#F7CBBE`, filets `#F3C4B6` | métadonnées dessus en `#5E5953` (le gris `--pb-ink-3` n'y passe pas) |
| **Soleil** `#F2B544` | réussite : point de jalon, détail d'illustration | jamais en texte, jamais seul porteur de sens |

Avatars à initiales : alternance abricot (`#9A3412` sur `#FDE7D7`), sauge (`#1F5F5B` sur `#DCE8E3`), pierre (`#44403C` sur `#F3F1EE`).

### Statuts
Un statut s'affiche toujours en **point carré de 6px + libellé** : `■ Terminé`, `■ En retard`.
Jamais de pilule colorée en fond pastel. Jamais de couleur sans texte.

| Statut | Token | Usage |
|---|---|---|
| Terminé | `--pb-ok` | étape validée |
| À surveiller | `--pb-warn` | en retard, échéance proche |
| Erreur | `--pb-error` | blocage — avec icône et texte, pour ne pas être confondu avec le Signal |
| À venir | `--pb-idle` | pas encore commencé |

### Interdits
Indigo/violet, dégradés, texte en dégradé, halos, une couleur différente par catégorie, plus de deux teintes douces sur un même bloc.

---

## 2. Typographie

**IBM Plex Sans** pour l'interface, **IBM Plex Mono** pour tout ce qui se compte ou se date.
Choix : une famille conçue pour l'ingénierie, cohérente entre sans et mono, sous licence libre (OFL), et moins vue que Inter ou Geist.

| Rôle | Taille / interligne | Graisse | Police |
|---|---|---|---|
| Titre de page (1 par écran) | 28 / 34 | 600 | Sans, tracking −0.01em |
| Titre de panneau | 20 / 28 | 600 | Sans |
| Titre de section | 16 / 24 | 600 | Sans |
| Texte d'interface | 14 / 20 | 400 – 500 | Sans |
| Libellé, liste dense | 13 / 20 | 400 – 500 | Sans |
| Métadonnée | 12 / 16 | 400 | **Mono**, chiffres tabulaires |

### Ce qui passe en mono
`Jour 2` · `5/11` · `30 min` · `12 déc.` · `1 248 documents` · `il y a 4 min` · identifiants · raccourcis clavier.

### Interdits
Graisse 700+, petits libellés en MAJUSCULES espacées au-dessus des titres, serif italique décoratif, plus de 3 tailles dans un même bloc, texte < 12px.

---

## 3. Structure et surfaces

### Pas de cartes par défaut
Les blocs sont des **zones séparées par des filets de 1px** (`--pb-border`), posées à plat sur `--pb-surface-0`.
Une bordure fermée n'est utilisée que pour un objet *manipulable* (champ, menu, tiroir).
Jamais de carte dans une carte.

### Listes plutôt que grilles de cartes
Les étapes, personnes et documents s'affichent en **lignes** de 44px minimum :
```
□  Signer la charte informatique          Jour 1   15 min   SB Sarah   ›
──────────────────────────────────────────────────────────────────────────
■  Café avec l'équipe produit             Jour 2   30 min   TL Thomas  ›
```
Survol : fond `--pb-surface-2`, sans ombre ni déplacement.

### Formes
- Rayon **6px maximum** (panneaux, tiroir) ; 4px pour boutons et champs ; 2px pour segments et points.
- Cercles réservés aux **avatars**.
- **Une seule ombre** (`--pb-shadow-overlay`), pour ce qui flotte : tiroir, menu, popover. Aucune ombre sur le contenu.

### Grille
- Base d'espacement 4px ; les écarts usuels sont 8, 16, 24, 32.
- Barre latérale 232px sur `--pb-surface-1` ; contenu max 1120px.
- Longueur de ligne ≤ 72 caractères pour le texte courant.

---

## 4. Composants

### Bouton
| Variante | Fond | Texte | Quand |
|---|---|---|---|
| Primaire | `--pb-signal` | blanc | *une* action principale par écran (« Commencer ») |
| Neutre | `--pb-ink` | blanc | action forte non principale |
| Secondaire | transparent, bordure `--pb-line-strong` | `--pb-ink` | actions courantes |
| Discret | transparent | `--pb-ink-2` | actions de ligne, barres d'outils |

Hauteur 32px (dense) ou 40px ; rayon 4px ; graisse 500. Icône optionnelle, 16px, trait 1.5.

### Jauge segmentée (élément signature)
Remplace barre de niveau, anneau de progression et pourcentages multiples.
- Un segment par étape (ex. 11), 6px de haut, 2px d'écart, rayon 2px.
- Terminé : `--pb-ink` · En cours : `--pb-signal` · À venir : `--pb-line`.
- Toujours accompagnée du compteur mono : `5/11 · Jour 2`.
- **Une seule** indication de progression par écran.

### Carte des contacts (élément signature)
Le « cerveau » de PulseBrain rendu visible : les personnes que le nouvel arrivant a rencontrées et celles qui restent à rencontrer, reliées par équipe.
- Nœuds : avatars à initiales, 24px. Rencontré : plein `--pb-ink`. À rencontrer : contour `--pb-line-strong`.
- Liens : filets 1px `--pb-line`. La prochaine personne à rencontrer porte un contour `--pb-signal`.
- C'est ce composant, et non un compteur de points, qui montre l'avancement humain de l'intégration.

### Statut
Point carré 6px + libellé 13px. Voir § 1.

### Champ
Hauteur 36px, bordure `--pb-line-strong`, rayon 4px, fond blanc. Focus : `--pb-focus` (anneau noir, pas de halo coloré).

### Navigation latérale
Fond corail clair (`--pb-corail`). Lignes de 36px, icône 16px trait 1.5, texte 14px. Actif : fond `--pb-corail-2`, texte `--pb-ink`, graisse 500, barre verticale de 2px en `--pb-signal` à gauche. Les compteurs sont en mono, alignés à droite.

### Tiroir (détail d'une étape)
Panneau à droite, 480px, rayon 6px côté intérieur, `--pb-shadow-overlay`. Ouverture 240ms, glissement sans rebond.

---

## 5. Icônes
- Trait 1.5px, 16px dans l'interface, 20px maximum.
- Couleur `--pb-ink-3` ; `--pb-ink` si actif. Jamais dans un carré ou un cercle coloré.
- Une icône accompagne un libellé ; elle ne le remplace que pour des actions universelles (fermer, chercher).

---

## 6. Mouvement
- Le mouvement **confirme une action**, il ne décore pas.
- Durées 120 / 180 / 240ms, courbe `--pb-ease` (sortie douce, sans rebond).
- Interdits : pulsation en boucle, rebond/élastique, soulèvement au survol, confettis, compteurs qui défilent.
- Toutes les durées tombent à 0 avec `prefers-reduced-motion`.

---

## 7. Marque

### Logotype
`pulsebrain` en IBM Plex Sans 600, minuscules, tracking −0.02em, suivi d'un **carré plein de 6px en Signal** posé sur la ligne de base.
Le carré est le seul symbole de la marque : il réapparaît comme point de statut actif et comme segment en cours de la jauge.
Pas de pictogramme « cerveau », pas de ligne d'électrocardiogramme, pas de carré arrondi coloré.

### Voix
Voir PRODUCT.md § Ton et rédaction.

---

## 8. Référents : Alma et Noé

Deux personnages accompagnent l'utilisateur. **Leur dessin est figé : il ne change plus jamais.**

| | Rôle | Fond | Fichier original |
|---|---|---|---|
| **Alma** | accueille, rappelle la prochaine étape, célèbre les jalons | Abricot | `brand/mascottes/alma.svg` |
| **Noé** | répond aux questions, trouve le bon document ou la bonne personne | Sauge clair | `brand/mascottes/noe.svg` |

### Règles d'immuabilité
- Les fichiers `alma.svg` et `noe.svg` sont les **originaux de référence**. On les utilise tels quels, en `<img>`, jamais redessinés, retracés ou recréés « à l'identique ».
- Interdit : modifier les traits, les proportions, les couleurs, la coiffure, les vêtements ; recadrer hors du cercle ; ajouter un filtre, une ombre ou une animation ; les remplacer par une autre illustration ou une image générée.
- Une nouvelle pose ou expression ne peut être créée **qu'à partir de ces originaux**, validée explicitement, puis ajoutée ici comme nouvel original.
- Dans les maquettes, chaque mascotte placée est **verrouillée** (`data-locked`).

### Usage
- Taille : 32px (liste, chat), 48px (en-tête de bloc), 200px maximum (écran vide, célébration).
- Un seul référent visible par bloc ; les deux ensemble seulement pour un écran vide ou d'accueil.
- Chaque prise de parole est une bulle (`--pb-abricot` pour Alma, `--pb-sauge-tint` pour Noé) avec du texte en `--pb-ink-2`, au vouvoiement, sans émoji.
- Nom alternatif : `alt="Alma, référente PulseBrain"` / `alt="Noé, référent PulseBrain"`.

---

## 9. Liste de contrôle avant publication d'un écran
- [ ] Lisible et hiérarchisé en niveaux de gris
- [ ] Signal utilisé ≤ 3 fois, une seule action primaire
- [ ] Une seule indication de progression
- [ ] Aucune ombre hors éléments flottants, aucun rayon > 6px
- [ ] Chiffres, dates et durées en mono
- [ ] Aucun émoji, aucune étincelle, aucune icône dans un carré coloré
- [ ] Alma et Noé utilisés depuis leurs fichiers originaux, non modifiés
- [ ] Contrastes AA vérifiés, focus visible, cibles ≥ 44px
- [ ] Aucune valeur hors de `tokens.css`

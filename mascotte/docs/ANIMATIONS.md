# Catalogue des animations de Bado

Source : [`animations/bado.css`](../animations/bado.css). Démo en direct : [`animations/demo.html`](../animations/demo.html).

**Principe : l'énergie suit l'émotion.** Élastique (squash and stretch, rebonds) pour la joie ; lent et sans rebond pour les moments délicats.

Toutes les animations sont en boucle (`infinite`), en CSS pur, et désactivées si l'utilisateur a activé « réduire les animations » (`prefers-reduced-motion`).

## États

| État | Classe sur `<svg>` | Cible | Keyframes | Durée | Ce qui se passe |
|---|---|---|---|---|---|
| Accueil | `s-accueil` | `.root` | `bado-hello` | 3,4 s | Tombe de 60 px, s'écrase (1,18 × 0,82), rebondit, se balance −6° / +4° / −2° |
| Montre | `s-pointe` | `.nub` | `bado-poke` | 2,4 s | La bosse « main » pointe 2 fois (+8 px, −3 px), puis pause |
| Bravo | `s-bravo` | `.root`, `.rays` | `bado-jump`, `bado-rays` | 1,8 s | S'écrase, saute de 38 px étiré (0,88 × 1,16), retombe en gelée ; les rayons éclatent |
| Encouragement | `s-encouragement` | `.root` | `bado-nod` | 3,4 s | Hochement lent −4° / +3°, pas de rebond |
| Réflexion | `s-reflexion` | `.root`, `.pupil`, `.dots` | `bado-breathe`, `bado-scan`, `bado-dot` | 2,6 s / 1,2 s | Respire (1,04 × 0,96), les yeux balaient (−7 → +1 px), les 3 points sautillent en décalé |
| Repos | `s-repos` | `.root` | `bado-breathe` | 4,2 s | Respiration lente |
| Perdu (404) | `s-lost` | `.root`, `.pupil` | `bado-lost`, `bado-scan2` | 3 s | Se penche −6° / +6°, le regard cherche |

**Clignement** : tout œil `.eye.blink` cligne (`bado-blink`, 4,6 s, fermeture à 93 %). Les yeux fermés de `repos` ne clignent pas.

## Interface

| Animation | Classe | Keyframes | Durée | Usage |
|---|---|---|---|---|
| Transition entre états | `.morph` / `.morph.on` | `bado-jelly` | 0,6 s (une fois) | Empiler un calque par état ; ajouter `.on` au nouvel état. Voir le JS de `demo.html` |
| Suivi du curseur | (JS) | — | — | Mettre `pupil_attr='data-follow'` puis fixer `transform="translate(dx dy)"` sur les pupilles (max 5 px × 4 px). Voir `demo.html` |
| Jauge dans la fente | `.gauge` (`bado(gauge=True)`) | `bado-fill` | 5 s | La fente se remplit. À utiliser avec parcimonie : la fente est la signature |
| Coucou | `.peek` (sur un conteneur HTML) | `bado-peek` | 4,5 s | Bado dépasse du bord droit (parent en `overflow:hidden`) |

## Site et com

| Animation | Classe | Keyframes | Durée | Usage |
|---|---|---|---|---|
| Logo | `.drop` + `.word` | `bado-drop`, `bado-word` | 4 s | Bado tombe, rebondit, puis le mot apparaît |
| Cordon | `.swing` (dans `lanyard()`) | `bado-swing` | 2,8 s aller-retour | Balancement ±8° depuis le haut du cordon (hero de landing) |
| Le nouvel arrivant | `.newcomer`, `.look` (dans `crowd()`) | `bado-arrive`, `bado-look` | 6 s | Bado arrive en 2 sauts ; les badges pâles tournent les yeux vers lui |
| Stickers | `s-<état>` + `bado(sticker=True)` | ceux de l'état | — | Liseré blanc ; pour Slack et Teams |

## Points techniques à respecter

- **Pivot** : `.root` a `transform-box: fill-box; transform-origin: 50% 100%` (bas-centre). Les écrasements partent du sol.
- **Ne jamais animer** le `<g transform="rotate(…)">` sous `.root` : une animation CSS `transform` écrase l'attribut `transform` du même élément.
- Les `translate` en px dans le SVG sont en **unités du viewBox** (200 = largeur de Bado).
- `.swing` utilise `transform-origin: 100px 0` en coordonnées du viewBox du cordon (pas de `fill-box`).
- Courbe du saut d'accueil : `cubic-bezier(.3,.7,.4,1)`. Les mouvements calmes : `ease-in-out`.
- Fichiers prêts à l'emploi : `assets/animated/*.svg` embarquent le CSS minifié, donc ils s'animent seuls dans un `<img>`.

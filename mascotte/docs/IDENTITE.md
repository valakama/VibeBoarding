# Identité de Bado

## En une phrase

Bado est le badge du premier jour devenu personnage : le symbole universel du « nouveau dans la boîte », qui guide chaque nouvel arrivant pendant son onboarding.

## Fiche

| Champ | Valeur |
|---|---|
| Nom | Bado (de « badge ») |
| Nature | Un badge d'entreprise vivant, en forme de blob |
| Rôle | Guide pendant les tutoriels, compagnon de progression |
| Ne fait pas | Répondre aux questions : ce n'est pas un chatbot (hors périmètre du produit) |
| Public | Surtout l'onboardé ; discret côté manager et admin ; mascotte de marque sur la com |
| Ton | Coach pro et rassurant, **tutoiement**, jamais infantilisant |
| Présence | Discrète : uniquement aux moments clés, jamais un avatar permanent |
| Personnalisation | Aucune par l'entreprise cliente (couleur fixe) |
| Signature | La fente du cordon en haut du corps, et une seule couleur : le corail |

## Style graphique

- Un **seul aplat corail** `#EC5638` pour le corps. Pas de dégradé, pas de contour, pas d'ombre interne.
- **Gros yeux** : blanc + pupille noire. Les émotions passent par les yeux, la bouche et la silhouette.
- **Pas de membres**, pas d'accessoire. Seule exception : une petite bosse « main » dans l'état Montre.
- **Bas ondulé** en 4 bosses, comme des petits pieds.
- La **fente du cordon** est un trou : elle prend la couleur du fond (blanc sur fond clair, nuit sur fond sombre).

## Palette

| Nom | Hex | Usage |
|---|---|---|
| Corail | `#EC5638` | Le corps, toujours |
| Encre | `#141414` | Pupilles, bouche, yeux fermés |
| Blanc | `#FFFFFF` | Blanc des yeux, fente sur fond clair |
| Nuit | `#1E2236` | Fond sombre de référence |
| Pâle | `#F2D9D1` | Badges « foule » uniquement (composition Le nouvel arrivant) |

## Les 6 états (+1)

| ID | Nom | Moment dans l'app | Expression | Phrase type |
|---|---|---|---|---|
| `accueil` | Accueil | Premier login, premier jour | Sourire, regard vers l'utilisateur | « Salut Michel, moi c'est Bado. Je t'accompagne pendant tes premières semaines. » |
| `pointe` | Montre | Tutoriel de la page et du wiki | Penché à droite, regard à droite, bosse « main » | « Ici, tes premières missions. On commence par celle-ci ? » |
| `bravo` | Bravo | Mission ou étape terminée | Grands yeux, bouche ouverte, rayons | « Mission terminée. Belle avancée, on enchaîne quand tu veux. » |
| `encouragement` | Encouragement | Mission en retard | Paupières tombantes compatissantes, petit sourire | « Cette mission a pris du retard, ça arrive. Voici par où reprendre. » |
| `reflexion` | Réflexion | Génération du parcours par l'IA (loader) | Regard en l'air, bouche ronde, trois points | « Je prépare ton parcours à partir de ton profil… » |
| `repos` | Repos | État vide, rien à faire | Yeux fermés apaisés | « Rien de prévu pour l'instant. Profites-en pour explorer le wiki. » |
| `lost` | Perdu | Page 404 | Regard qui cherche, bouche hésitante | « Cette page s'est perdue en route. » |

Les phrases sont des exemples de ton : tutoiement, phrases courtes, aucune culpabilisation (surtout pour `encouragement`).

## Règles d'usage

**Oui**
- Un seul aplat corail, sans dégradé ni contour (sauf liseré blanc des stickers).
- Toujours la fente du cordon en haut.
- Étirer ou tasser de 10 % maximum dans les poses fixes (les animations vont jusqu'à ±18 % le temps d'un rebond).
- Lisible dès 24 px : utiliser `bado-avatar` (recadré serré) pour les petites tailles.
- Favicon et icône iOS : Bado avec son visage (hors de l'interface). Logo dans l'interface : la silhouette `bado-logo`, **sans visage**, pour qu'il ne devienne pas un avatar permanent. Détails dans le [README](../README.md#icônes-et-logo).

**Non**
- Pas de bras, de jambes, ni d'accessoire (mug, clés…).
- Pas d'autre couleur pour le corps.
- Ne pas le faire parler comme un chatbot.
- Pas d'ombre portée dans l'interface (l'ombre au sol légère des SVG est optionnelle : `shadow=False`).
- Pas de rebond pour les moments délicats (retard, erreur) : l'énergie suit l'émotion.

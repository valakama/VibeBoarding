# Historique des décisions

Comment on est arrivé à Bado, pour éviter de refaire les mêmes allers-retours.

## Cadre fixé dès le départ

- Rôle : guide pendant les tutoriels et compagnon de progression. **Pas un chatbot** (hors périmètre du produit).
- Mascotte de marque : présente dans l'app (surtout côté onboardé) et sur la com.
- Ton coach pro et rassurant, tutoiement. Présence discrète. Non personnalisable par l'entreprise cliente.
- 6 états : accueil, montre, bravo, encouragement, réflexion, repos.
- Thème « glisse » (surf, skate) écarté : le nom VibeBoarding vient du « vibe coding » et peut changer.

## Pistes explorées

1. **Pablo, capybara au mug** (le collègue bienveillant qui s'entend avec tout le monde). Dessins flat géométriques, jugés pas assez beaux.
2. **Sacha, humain androgyne, hôte d'accueil, trousseau de clés.** Même verdict sur le rendu.
3. **Exploration de 4 directions artistiques** sur Pablo (trait éditorial, volume doux, géométrique contrasté, monoligne). Le volume doux a été retenu puis appliqué à Pablo et Sacha, sans convaincre.
4. **Style blob** à partir d'une référence fournie : aplat d'une seule couleur, gros yeux, pas de membres. Quatre concepts : Pablo en blob, la pousse, **le badge**, le nuage bouclé. Les finalistes étaient le badge et le nuage.
5. **Choix final : le badge**, baptisé Bado. Sa silhouette varie mieux d'un état à l'autre, il reste lisible en petit, et il raconte directement le « nouveau dans la boîte ».

## Décisions sur le mouvement

- Personnalité **mixte** : élastique pour la joie, calme pour les moments délicats.
- Animations d'interface retenues : clignement, suivi du curseur, transitions en gelée, jauge dans la fente, coucou depuis le bord.
- Animations de com retenues : logo, cordon, le nouvel arrivant, stickers, page 404.
- Livrable : CSS et SVG (reprenables tels quels dans l'app), plus une vidéo MP4 et un GIF de démo.

## Points ouverts

- Le nom « Bado » est une proposition : facile à changer (titre des docs, phrases d'exemple, `aria-label` dans `src/bado.py`).
- La jauge dans la fente touche à la signature du personnage : à valider en usage réel.

## 5 décembre 2026 : VibeBoarding devient Viboarding

L'app est renommée **Viboarding** (#77). Bado garde son nom et son dessin ; seuls changent les `aria-label`, les libellés de la démo et de la vidéo (`src/bado.py`, `src/build.py`, `src/video/scenes.py`), puis les SVG et `animations/demo.html` régénérés. Les mentions de « VibeBoarding » plus haut dans ce document sont gardées telles quelles : elles racontent l'historique.

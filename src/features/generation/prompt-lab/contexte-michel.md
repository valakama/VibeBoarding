Génère le brouillon du parcours d'intégration de Michel Durand à partir du contexte ci-dessous.

# Entreprise : Nébula

Nébula édite Nébula Insight, un logiciel de tableaux de bord pour les PME (environ 1 200 clients, 42 salariés).

## Contexte

### Culture et valeurs `ctx-culture`
Transparence, autonomie, feedback chaque semaine. On écrit avant de réunir : une décision importante passe d'abord par une page Notion commentée. Le droit à l'erreur est réel, à condition d'en parler vite.

### Équipes `ctx-equipes`
Produit (développement et design), Data, Sales, Ops (IT, sécurité, outils internes), Marketing. L'équipe Produit livre Nébula Insight ; elle travaille en sprints de deux semaines.

### Outils `ctx-outils`
Notion (documentation), Slack (échanges), GitHub (code), Figma (maquettes), HubSpot (clients). Karim Haddad donne les accès GitHub, Figma et VPN via le canal #it-support, sous 24 h.

### Process `ctx-process`
Release toutes les deux semaines. Revue de code obligatoire par deux personnes. Démo de sprint le vendredi à 16 h, où chacun présente ce qu'il a livré. Rétrospective un vendredi sur deux.

## Documents autorisés

### Notion
- **Setup poste dev** `notion-setup-poste-dev` (Référence) : installer Node 22, pnpm et Docker ; demander l'accès GitHub dans #it-support ; activer la double authentification ; cloner le monorepo et lancer `pnpm dev` ; demander un compte Figma en lecture.
- **Charte d'architecture front-end** `notion-charte-front` (Référence) : React et TypeScript strict ; composants du design system Orbit uniquement ; accessibilité AA exigée ; tests Playwright sur les parcours clés ; un composant par dossier avec son test.
- **Guide de contribution** `notion-guide-contribution` (Référence) : les tickets « good first issue » sont réservés aux arrivants ; branche `prénom/sujet` ; modèle de PR avec captures ; la CI doit passer avant la revue.
- **Process de release** `notion-process-release` (Référence) : branche de release le lundi, gel du code le mercredi, mise en production le jeudi, démo le vendredi. Les correctifs urgents passent par Yanis Roux.
- **Vision produit 2027** `notion-vision-produit` : la v2 du tableau de bord (personnalisation, partage, accessibilité) est la priorité de l'année ; trois segments clients : commerce, services, industrie.
- **Orbit, notre design system** `notion-design-system` : bibliothèque Figma, Storybook, jetons de couleur ; Sarah Benali en est responsable ; un audit d'accessibilité des composants est prévu ce trimestre.
- **Sécurité et accès** `notion-securite` (Référence) : formation sécurité obligatoire en semaine 1 ; gestionnaire de mots de passe ; VPN pour l'administration.
- **Absences et congés** `notion-absences` (Référence) : demandes dans l'outil RH ; au-delà de 3 jours, prévenir 2 semaines avant ; validation par le manager.

### Slack
- **#produit** `slack-produit` : canal de l'équipe Produit. Messages épinglés : daily à 9 h 45, démo de sprint le vendredi à 16 h, tableau des tickets du sprint.
- **#it-support** `slack-it-support` : demandes d'accès et de matériel, traitées par Karim Haddad sous 24 h.
- **#retours-clients** `slack-retours-clients` : chaque lundi, les dix retours clients marquants de la semaine, partagés par les Sales.
- **#general** `slack-general` : annonces de l'entreprise, all-hands le premier jeudi du mois.

### Google Drive
- **Dossier RH** `drive-dossier-rh` : dossier administratif et mutuelle à compléter la première semaine, avec Laura Nguyen.
- **Calendrier des sprints** `drive-calendrier-sprints` : dates des sprints, releases et démos du trimestre.

## Objectifs de l'équipe Produit
- Livrer la v2 du tableau de bord `obj-equipe-v2`
- Maîtriser le cycle de release `obj-equipe-release`
- Rencontrer chaque équipe métier `obj-equipe-metiers`

## Tags de thème
Culture, Outils, Équipe, Technique

## Organigramme
- Jeanne Morel `p-jeanne-morel` : CEO, Direction.
- Claire Petit `p-claire-petit` : responsable Produit, manager de Michel. Contacter pour : priorités produit.
- Lucie Moreau `p-lucie-moreau` : développeuse front-end senior, Produit. Contacter pour : code front, revue de code.
- Yanis Roux `p-yanis-roux` : développeur back-end senior, Produit. Contacter pour : API, architecture, correctifs urgents.
- Sarah Benali `p-sarah-benali` : product designer, Produit. Contacter pour : maquettes, UI, design system Orbit.
- Inès Lambert `p-ines-lambert` : data analyst, Produit. Contacter pour : données d'usage du produit.
- Karim Haddad `p-karim-haddad` : responsable IT et Ops, Ops. Contacter pour : accès, matériel, sécurité.
- Laura Nguyen `p-laura-nguyen` : responsable RH. Contacter pour : congés, mutuelle, dossier RH.
- Marc Leroy `p-marc-leroy` : head of Sales, Sales. Contacter pour : clients, démos commerciales.
- Élodie Garnier `p-elodie-garnier` : responsable Data, Data. Contacter pour : indicateurs et données.
- Romain Faure `p-romain-faure` : responsable Marketing, Marketing. Contacter pour : lancements, communication.

# Profil de Michel Durand

- Poste : développeur front-end, équipe Produit, manager Claire Petit.
- Arrivée : mardi 1er décembre 2026, à Lyon.
- Langues : français, anglais courant.
- Expérience : 4 ans ; master en informatique ; dernier poste : développeur front-end dans une agence web.
- Compétences : React, TypeScript, accessibilité, tests Playwright, design systems.
- Apprend de préférence : en lisant de la documentation, en pair programming.
- Objectifs pour ses trois premiers mois : comprendre l'architecture du produit, livrer une fonctionnalité de bout en bout sur la v2 du tableau de bord, devenir le référent accessibilité de l'équipe.

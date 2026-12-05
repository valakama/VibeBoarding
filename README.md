# VibeBoarding

Plateforme d'onboarding personnalisée pour accompagner les nouveaux arrivants dans l'entreprise.

## Problème

Michel arrive dans une nouvelle entreprise. Il est perdu : il ne sait pas où chercher l'information et doit sans cesse solliciter ses collègues, ce qui leur fait perdre du temps.

## Solution

Une plateforme dédiée qui guide le nouvel arrivant avec un **parcours d'intégration adapté** :

- à son profil et à ses besoins,
- aux informations de l'entreprise,
- à ses premières missions.

Le nouvel arrivant sait **quoi faire**, **dans quel ordre** et **qui solliciter**.

## Profils utilisateurs

| Profil | Qui | Ce qu'il voit et fait |
| --- | --- | --- |
| **Onboardé** | Nouvel arrivant | Suit son parcours d'intégration et ses missions |
| **Manager** | Responsable d'équipe | Voit **uniquement ses onboardés**, valide et ajuste leur parcours, suit leur avancement, crée leurs comptes |
| **Admin** | CEO | Configure la plateforme, voit l'**avancement global** de tous les onboardings, crée des comptes |

Deux rôles sans compte dédié apparaissent aussi dans les parcours :

- **Buddy principal** : le collègue vers qui l'onboardé se tourne par défaut.
- **Référent de mission** : la personne à solliciter pour une mission précise (par exemple l'IT pour l'installation des outils).

## Fonctionnalités

### 1. Authentification

- Connexion via **SSO** : Google, Microsoft, etc.
- Les comptes sont **créés par un manager ou par le CEO** : pas d'inscription libre.
- À la création de son compte, l'onboardé reçoit un **e-mail d'invitation** pour se connecter.

### 2. Profil de l'onboardé

- Le **CV** peut être joint par le manager dès la création du compte. Sinon, l'onboardé le dépose à sa première connexion.
- Le formulaire de profil est **prérempli à partir du CV**.
- L'onboardé **relit, corrige et complète** son profil.
- Le profil, croisé avec le contexte de l'entreprise et les sources connectées, sert à **générer le parcours**.

### 3. Parcours et missions

#### Génération et validation

- L'**IA génère un brouillon** du parcours et des missions.
- Le **manager relit le brouillon**, ajoute, supprime ou modifie des missions, puis le **valide**. L'onboardé n'y a accès qu'après cette validation.
- Le manager peut **modifier le parcours à tout moment** ensuite (ajouter, supprimer, reporter des missions, décaler des échéances). L'onboardé est prévenu des changements.

#### Structure

- Le parcours est découpé en **étapes**. Chaque étape a :
  - un **objectif** (ex. : « Être opérationnel sur les outils ») ;
  - une **période cible** (ex. : « d'ici la fin de la semaine 1 »).
- Chaque étape contient ses **missions**.
- Les missions portent des **thèmes sous forme de tags** (Culture, Outils, Équipe, Technique…), personnalisables par le manager.
- Les missions répondent à des **objectifs personnels** (propres à l'onboardé) ou **d'équipe** (partagés par l'équipe).

#### Ordre des missions

- L'ordre du parcours est **recommandé** : la plateforme met en avant la prochaine mission, mais l'onboardé peut avancer dans le désordre.
- Les missions qui ont des **prérequis** sont « **fortement recommandées** » : la plateforme prévient l'onboardé s'il ne les a pas faites, sans le bloquer.

#### Validation des missions

Le type de validation est fixé par le manager lors de la relecture du brouillon :

- **missions simples** (lire un document, rencontrer quelqu'un) : l'onboardé les coche lui-même ;
- **missions avec livrable** (première tâche technique, présentation) : le manager les valide.

#### Référents

- Chaque mission peut avoir un **référent**, proposé par l'IA à partir de l'organigramme et confirmé par le manager.
- Les référents sont **prévenus** par une notification (ex. : « Tu es référent de Michel pour la mission X, prévue semaine 1 »).
- Un **buddy principal** est désigné pour tout ce qui n'a pas de référent.

#### Commentaires

- L'onboardé peut **commenter chaque mission** pour dire ce qui était utile ou ce qui manquait.
- Le **manager** voit les commentaires de ses onboardés.
- Le **CEO** les voit **de façon agrégée et anonyme**.

#### Retards

- L'**onboardé est relancé** d'abord (ex. : « Il te reste 2 missions pour cette étape »).
- Si le retard dure, le **manager est alerté**.

#### Fin du parcours

- **Pour l'onboardé** : un écran de félicitations avec des **confettis** 🎉, un message « Tu es prêt ! » et **quelques conseils** pour la suite.
- **Pour le manager** : une **analyse détaillée** du parcours, qui montre ce qui a bien marché et ce qui a été plus compliqué (étapes en retard, blocages, missions mal notées, commentaires).

### 4. Page d'accueil de l'onboardé

- **Organigramme** de l'entreprise pour savoir qui fait quoi et à qui s'adresser.
- **Parcours** avec l'étape en cours et la prochaine mission recommandée.
- **Buddy principal** et référents des missions.
- **Tutoriel de la page** : une visite guidée qui présente les informations affichées.
- **Tutoriel du wiki interne** : comment trouver l'information dans la documentation de l'entreprise.
- **Événements** liés à ses missions (réunions, points d'équipe, formations…), synchronisés avec le **calendrier** (Google Calendar, Outlook).

### 5. Côté manager

#### Tableau de bord

- Liste de **ses onboardés** et de leur avancement dans le parcours.
- Suivi des missions : terminées, en cours, en retard.
- Missions avec livrable **à valider**.
- Commentaires laissés par ses onboardés.

#### Gestion des comptes et des parcours

- Création du compte d'un onboardé, ajout du CV et envoi de l'invitation.
- Relecture et validation du brouillon de parcours.
- Modification du parcours en cours de route.

#### Sources de l'équipe

- Ajout de **sources propres à son équipe** (Notion de l'équipe, canal Slack…).

### 6. Côté admin (CEO)

#### Vue globale

Des **graphiques** pour suivre l'ensemble des onboardings :

1. **Avancement des onboardings en cours** : dans les temps, en retard, bloqués.
2. **Temps moyen par étape** et étapes où les onboardés traînent le plus.
3. **Comparaison par équipe ou par manager**, présentée comme une aide (« l'équipe X a besoin de soutien ») plutôt que comme un classement.
4. **Satisfaction des onboardés**, à partir des retours sur les missions.
5. **Missions problématiques** : celles qui reçoivent souvent des retours négatifs.
6. **Charge des référents** : qui est le plus sollicité.

#### Configuration

- Ajout de **contexte sur l'entreprise** (culture, équipes, outils, process…).
- **Connexion de sources d'information** : Notion, Slack, Google Drive, etc.
  - Le CEO **choisit précisément** ce que l'IA peut lire (tels espaces Notion, tels canaux Slack publics, tels dossiers Drive), pour éviter toute fuite d'informations confidentielles.
  - Les sources servent principalement **à la génération du parcours**, et peuvent aussi être **rattachées aux missions** (ex. : un document Notion à lire).

#### Gestion de l'organigramme

- **Import** de l'organigramme (ex. : fichier CSV).
- Modification de l'organigramme affiché aux onboardés.

## Hors périmètre (pour l'instant)

- Assistant conversationnel (chatbot) qui répond aux questions de l'onboardé.
- Regénération de la suite du parcours par l'IA en cours de route.

## Points ouverts

- **Canal des notifications** : e-mail, notifications dans la plateforme, Slack ou Teams ?
- **Après le parcours** : l'ancien onboardé peut-il devenir buddy ou référent pour les prochains arrivants ?
- **Données personnelles (RGPD)** : combien de temps garde-t-on le CV, et comment informe-t-on l'onboardé de son utilisation ?

## Idées à étudier

- **Checklist « J-1 »** pour que le manager prépare l'arrivée (accès, matériel, buddy).
- **Vue « Ma semaine »** sur la page d'accueil : les missions de la semaine et les événements du calendrier.
- **Barre de progression par thème** (ex. : « Outils 4/5 »).
- **Point d'étape automatique** avec le manager à la fin de chaque étape, avec création de l'événement dans le calendrier.
- **Bouton « Je suis bloqué »** sur chaque mission, qui prévient le manager.
- **L'onboardé propose ses propres missions** (ex. : « rencontrer l'équipe produit »), que le manager accepte ou refuse.
- **Questions sur le style d'apprentissage** dans le profil, pour adapter le type de missions.
- **« Me contacter pour… »** sur chaque personne de l'organigramme.
- **Résumé mensuel par l'IA** pour le CEO.
- **Contrôle de fraîcheur** des documents rattachés aux missions.
- **Rapport d'étonnement** en fin de parcours.
- **Question « Avec le recul… »** un mois après la fin du parcours.
- **Amélioration des modèles de parcours** à partir des commentaires des onboardés.

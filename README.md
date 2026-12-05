# VibeBoarding

Plateforme d'onboarding personnalisée pour accompagner les nouveaux arrivants dans l'entreprise.

## Problème

Michel arrive dans une nouvelle entreprise. Il est perdu : il ne sait pas où chercher l'information et doit sans cesse solliciter ses collègues, ce qui leur fait perdre du temps.

## Solution

Une plateforme dédiée qui guide le nouvel arrivant avec un **parcours d'intégration adapté** :

- à son profil et à ses besoins,
- aux informations de l'entreprise,
- à ses premières missions.

## Profils utilisateurs

| Profil | Qui | Ce qu'il voit et fait |
| --- | --- | --- |
| **Onboardé** | Nouvel arrivant | Suit son parcours d'intégration et ses missions |
| **Manager** | Responsable d'équipe | Voit **uniquement ses onboardés**, suit leur avancement, crée leurs comptes |
| **Admin** | CEO | Configure la plateforme, voit l'**avancement global** de tous les onboardings, crée des comptes |

## Fonctionnalités

### 1. Authentification

- Connexion via **SSO** : Google, Microsoft, etc.
- Les comptes sont **créés par un manager ou par le CEO** : pas d'inscription libre.
- À la création de son compte, l'onboardé reçoit un **e-mail d'invitation** pour se connecter.

### 2. Côté onboardé

#### Formulaire de profil prérempli

- Le formulaire est **prérempli à partir du CV** de la personne pour recueillir un maximum d'informations sans effort.
- L'onboardé complète ou corrige les informations.
- Ces données, croisées avec le contexte de l'entreprise, servent à **générer son parcours et ses missions**.

#### Page d'accueil

- **Organigramme** de l'entreprise pour savoir qui fait quoi et à qui s'adresser.
- **Premières missions** : la liste de ce qu'il doit faire pendant son onboarding.
- **Tutoriel de la page** : une visite guidée qui présente les informations affichées.
- **Tutoriel du wiki interne** : comment trouver l'information dans la documentation de l'entreprise.
- **Événements** liés à ses missions (réunions, points d'équipe, formations…), synchronisés avec le **calendrier** (Google Calendar, Outlook).

### 3. Parcours et missions

- Chaque onboardé suit un **parcours** d'intégration.
- Les **missions sont générées par l'IA** et s'inscrivent dans ce parcours.
- Les missions répondent à deux types d'**objectifs** :
  - **personnels** : propres à l'onboardé, selon son profil et son poste ;
  - **d'équipe** : partagés par les membres d'une même équipe.
- La génération s'appuie sur le profil de l'onboardé, le contexte de l'entreprise et les **sources d'information connectées**.

### 4. Côté manager

#### Tableau de bord

- Liste de **ses onboardés** et de leur avancement dans le parcours.
- Suivi des missions : terminées, en cours, en retard.

#### Gestion des comptes

- Création du compte d'un onboardé et envoi de l'invitation.

### 5. Côté admin (CEO)

#### Vue globale

- **Graphiques** de l'avancement global des onboardings dans l'entreprise.

#### Configuration du parcours

- Ajout de **contexte sur l'entreprise** (culture, équipes, outils, process…).
- **Connexion de sources d'information** : Notion, Slack, Google Drive, etc.
  - Elles sont utilisées principalement **à la génération du parcours**.
  - Elles peuvent aussi être **rattachées aux missions** (ex. : un document Notion à lire).
- Paramétrage du parcours d'intégration et des objectifs.

#### Gestion de l'organigramme

- **Import** de l'organigramme (ex. : fichier CSV).
- Modification de l'organigramme affiché aux onboardés.

## Hors périmètre (pour l'instant)

- Assistant conversationnel (chatbot) qui répond aux questions de l'onboardé.

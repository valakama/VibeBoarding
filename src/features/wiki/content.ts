export const WIKI_CARD_STEPS = [
  "Cherche par mot-clé dans l'espace Notion de Nébula",
  "Repère les pages marquées « Référence », toujours à jour",
  "Sinon, demande à ton buddy",
] as const;

export type WikiTutorialScreen = {
  title: string;
  body: string;
  tip: string;
};

export const WIKI_TUTORIAL_SCREENS: readonly WikiTutorialScreen[] = [
  {
    title: "Chercher par mot-clé dans Notion",
    body: "Commence toujours par la barre de recherche de l'espace Notion Nébula. Tape un mot simple : « mutuelle », « release », « VPN » ou le nom d'un outil.",
    tip: "Les titres des pages de référence sont courts et explicites.",
  },
  {
    title: "Repérer les pages « Référence »",
    body: "Certaines pages portent la mention « Référence ». Ce sont les sources officielles, relues et maintenues à jour par les responsables d'équipe.",
    tip: "En cas de doute entre deux notes, fie-toi toujours à la page Référence.",
  },
  {
    title: "Installer ton poste et tes accès",
    body: "Toutes les étapes techniques (Node, pnpm, Docker, GitHub, Figma) sont détaillées dans « Setup poste dev » et « Accès et outils ».",
    tip: "Si un accès manque, écris dans #it-support en mentionnant Karim Haddad.",
  },
  {
    title: "Contribuer et livrer en sécurité",
    body: "Avant ta première pull request, parcours « Charte front », « Guide de contribution » et « Sécurité et bonnes pratiques ».",
    tip: "Chaque mission importante pointe directement vers la bonne page.",
  },
  {
    title: "Congés, paie et réflexe buddy",
    body: "Les questions RH du quotidien sont regroupées dans « Absences et congés ». Et si tu ne trouves rien en deux minutes, demande à ton buddy ou au référent indiqué.",
    tip: "Personne ne s'attend à ce que tu devines seul : ton buddy est là pour ça.",
  },
];

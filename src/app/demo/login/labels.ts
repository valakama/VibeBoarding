import type { OnboardingStatus } from "@/db/schema";
import type { Status } from "@/components/vb/status-pill";

/** État du parcours affiché sur la carte d'un onboardé. */
export const ONBOARDING_PILLS: Record<OnboardingStatus, { status: Status; label: string }> = {
  invited: { status: "todo", label: "Invité" },
  profile_validated: { status: "pending", label: "Profil validé" },
  generating: { status: "progress", label: "Génération" },
  draft_ready: { status: "pending", label: "Brouillon à relire" },
  active: { status: "progress", label: "En cours" },
  completed: { status: "done", label: "Terminé" },
};

/** Personnages du scénario de démo, dans l'ordre où on les montre. */
export const KEY_PERSONAS: { email: string; scenario: string }[] = [
  { email: "jeanne.morel@nebula.example", scenario: "Vue globale et configuration du parcours" },
  { email: "claire.petit@nebula.example", scenario: "Tableau de bord, livrables à valider" },
  { email: "michel.durand@nebula.example", scenario: "Jour 4 : parcours, missions et agenda" },
  { email: "nina.rousseau@nebula.example", scenario: "Invitée : profil à remplir depuis son CV" },
  { email: "paul.lefevre@nebula.example", scenario: "Profil validé : parcours à générer" },
  { email: "sofia.martins@nebula.example", scenario: "Brouillon prêt à relire par Claire" },
  { email: "amina.diallo@nebula.example", scenario: "3 missions en retard" },
  { email: "thomas.girard@nebula.example", scenario: "Plus qu'une mission avant la fin" },
];

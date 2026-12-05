import type { SourceItemKind, SourceProvider } from "@/db/schema";

export type PersonInput = {
  id: string;
  fullName: string;
  jobTitle: string | null;
  teamName: string | null;
  contactTopics: string[];
};

export type SourceItemInput = {
  id: string;
  parentId: string | null;
  provider: SourceProvider;
  kind: SourceItemKind;
  title: string;
  content: string | null;
  isReference: boolean;
  enabledForAi: boolean;
  /** Équipe propriétaire de la connexion : `null` = source de l'entreprise. */
  connectionTeamId: string | null;
  connected: boolean;
};

export type ProfileInput = {
  city: string | null;
  languages: string[];
  yearsOfExperience: number | null;
  education: string | null;
  lastPosition: string | null;
  skills: string[];
  learningPreferences: string[];
  threeMonthGoals: string | null;
};

/** Tout ce que le moteur lit en base pour générer un brouillon. */
export type GenerationInput = {
  companyName: string;
  onboarding: {
    id: string;
    onboardeeName: string;
    onboardeePersonId: string | null;
    managerUserId: string | null;
    managerPersonId: string | null;
    jobTitle: string | null;
    /** `YYYY-MM-DD` ; `null` si le manager ne l'a pas renseignée. */
    arrivalDate: string | null;
    teamId: string | null;
    teamName: string | null;
  };
  profile: ProfileInput | null;
  contextBlocks: { title: string; content: string }[];
  sources: SourceItemInput[];
  teamObjectives: { id: string; title: string }[];
  tags: { id: string; label: string }[];
  people: PersonInput[];
};

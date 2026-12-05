// Profils pré-écrits, utilisés quand l'IA ne peut pas lire le CV : la démo ne casse jamais.
// Nina (seed) et Camille (recrue de la démo en direct) ; toute autre personne a un profil vide.
import type { CvExtraction } from "./extraction";

const EMPTY_EXTRACTION: CvExtraction = {
  firstName: null,
  lastName: null,
  city: null,
  languages: [],
  yearsOfExperience: null,
  education: null,
  lastPosition: null,
  skills: [],
  toVerify: [],
};

const PREWRITTEN: Record<string, CvExtraction> = {
  "nina.rousseau@nebula.example": {
    firstName: "Nina",
    lastName: "Rousseau",
    city: "Nantes",
    languages: ["Français", "Anglais (B2)"],
    yearsOfExperience: 4,
    education: "Master design d'interaction, L'École de design Nantes Atlantique",
    lastPosition: "Product designer · Agence Ressac · 2022 – ?",
    skills: ["Figma", "Recherche utilisateur", "Prototypage", "Design systems", "Accessibilité"],
    toVerify: [{ field: "lastPosition", reason: "On n'a pas trouvé la date de fin dans ton CV." }],
  },
  "camille.laurent@nebula.example": {
    firstName: "Camille",
    lastName: "Laurent",
    city: "Lyon",
    languages: ["Français", "Anglais (C1)"],
    yearsOfExperience: 3,
    education: "Diplôme d'ingénieur, INSA Lyon",
    lastPosition: "Développeuse front-end · Studio Kawa · 2022 – ?",
    skills: ["React", "TypeScript", "Accessibilité", "Tests Playwright"],
    toVerify: [{ field: "lastPosition", reason: "On n'a pas trouvé la date de fin dans ton CV." }],
  },
};

export function fallbackExtraction(email: string): CvExtraction {
  return PREWRITTEN[email.toLowerCase()] ?? EMPTY_EXTRACTION;
}

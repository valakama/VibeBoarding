// Lecture du CV par l'IA : schéma de sortie, consigne, conversion en champs du profil + origines.
import { z } from "zod";

import { generateStructured, pdfDocument, type StructuredResult } from "@/lib/ai";

import { fallbackExtraction } from "./fallback";
import { EMPTY_PROFILE, isEmptyValue, PROFILE_FIELDS, type ProfileValues, type StoredOrigins } from "./fields";

export const cvExtractionSchema = z.object({
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  /** Ville de résidence actuelle. */
  city: z.string().nullable(),
  /** Avec le niveau quand il est indiqué : « Anglais (C1) ». */
  languages: z.array(z.string()),
  yearsOfExperience: z.number().int().nullable(),
  /** Diplôme le plus élevé et établissement. */
  education: z.string().nullable(),
  /** « Intitulé · Entreprise · début – fin » (« ? » si la fin manque). */
  lastPosition: z.string().nullable(),
  skills: z.array(z.string()),
  /** Champs extraits mais incertains, avec la raison montrée à la recrue. */
  toVerify: z.array(z.object({ field: z.enum(PROFILE_FIELDS), reason: z.string() })),
});

export type CvExtraction = z.infer<typeof cvExtractionSchema>;

const SYSTEM_PROMPT = `Tu lis le CV d'une personne qui vient d'être recrutée, pour préremplir son profil d'arrivée.
Règles :
- N'invente rien : un champ absent du CV vaut null (ou une liste vide).
- Écris en français, sans mise en forme.
- languages : une entrée par langue, avec le niveau entre parenthèses s'il est indiqué.
- yearsOfExperience : années d'expérience professionnelle cumulées (stages exclus), arrondies.
- lastPosition : « Intitulé · Entreprise · début – fin », avec « ? » si la date de fin manque.
- skills : 8 compétences au plus, les plus utiles au poste.
- toVerify : un champ que tu as rempli mais dont tu doutes (date manquante, information ambiguë),
  avec une raison courte qui s'adresse à la personne en la tutoyant (« On n'a pas trouvé la date de fin dans ton CV. »).`;

/** Conversion de la sortie de l'IA en valeurs du formulaire et origines (champ vide → « À compléter »). */
export function extractionToProfile(extraction: CvExtraction): { values: ProfileValues; origins: StoredOrigins } {
  const values: ProfileValues = {
    ...EMPTY_PROFILE,
    firstName: trimmed(extraction.firstName),
    lastName: trimmed(extraction.lastName),
    city: trimmed(extraction.city),
    languages: cleanList(extraction.languages),
    yearsOfExperience: extraction.yearsOfExperience,
    education: trimmed(extraction.education),
    lastPosition: trimmed(extraction.lastPosition),
    skills: cleanList(extraction.skills),
  };
  const reasons = new Map(extraction.toVerify.map((item) => [item.field, item.reason]));
  const origins: StoredOrigins = {};
  for (const field of PROFILE_FIELDS) {
    if (isEmptyValue(values[field])) continue;
    const reason = reasons.get(field);
    origins[field] = reason ? `verify:${reason}` : "cv";
  }
  return { values, origins };
}

function trimmed(text: string | null): string {
  return text?.trim() ?? "";
}

function cleanList(items: string[]): string[] {
  return [...new Set(items.map((item) => item.trim()).filter(Boolean))];
}

/** Lit le CV (PDF) ; repli sur un profil pré-écrit si l'IA est indisponible. */
export function extractCv(cv: { data: Buffer }, email: string): Promise<StructuredResult<CvExtraction>> {
  return generateStructured({
    system: SYSTEM_PROMPT,
    content: [pdfDocument(cv.data.toString("base64")), { type: "text", text: "Voici le CV. Remplis le profil." }],
    schema: cvExtractionSchema,
    effort: "low",
    maxTokens: 4_000,
    fallback: () => fallbackExtraction(email),
  });
}

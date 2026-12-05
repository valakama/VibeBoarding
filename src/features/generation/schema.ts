import { z } from "zod";

import { missionKindEnum, stagePeriodEnum, validationTypeEnum } from "@/db/schema";

const missionSchema = z.object({
  /** `m1`, `m2`… dans l'ordre de tout le parcours : sert aux prérequis. */
  key: z.string(),
  title: z.string(),
  description: z.string(),
  /** Pour le manager : ce que la mission apporte, sans révéler le profil. */
  why: z.string(),
  kind: z.enum(missionKindEnum.enumValues),
  /** Identifiant d'un objectif d'équipe, clé d'un objectif personnel, ou `null`. */
  objectiveRef: z.string().nullable(),
  validation: z.enum(validationTypeEnum.enumValues),
  referentPersonId: z.string().nullable(),
  prerequisites: z.array(z.string()),
  sourceIds: z.array(z.string()),
  tags: z.array(z.string()),
});

/** Sortie attendue de l'IA : le brouillon d'un parcours. */
export const draftSchema = z.object({
  /** Identifiant de la personne du contexte ; inconnu ou vide = pas de buddy. */
  buddy: z.object({ personId: z.string(), reason: z.string() }),
  personalObjectives: z.array(z.object({ key: z.string(), title: z.string() })),
  stages: z.array(
    z.object({
      period: z.enum(stagePeriodEnum.enumValues),
      title: z.string(),
      objective: z.string(),
      missions: z.array(missionSchema),
    }),
  ),
});

export type Draft = z.infer<typeof draftSchema>;
export type DraftMission = Draft["stages"][number]["missions"][number];

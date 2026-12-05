// Accès à la base pour l'écran Profil : lecture, extraction du CV, enregistrement et validation.
import { eq } from "drizzle-orm";

import { db } from "@/db";
import { cvDocument, onboarding, profile, type FieldOrigin, type OnboardingStatus } from "@/db/schema";

import { extractCv, extractionToProfile } from "./extraction";
import { EMPTY_PROFILE, type ProfileValues, type StoredOrigins } from "./fields";

export type ProfilePageData = {
  onboardingId: string;
  status: OnboardingStatus;
  jobTitle: string;
  teamName: string;
  managerName: string | null;
  cv: { id: string; fileName: string } | null;
  profile: { values: ProfileValues; origins: StoredOrigins; extracted: boolean } | null;
};

type ProfileRow = typeof profile.$inferSelect;

function rowToValues(row: ProfileRow): ProfileValues {
  return {
    firstName: row.firstName ?? "",
    lastName: row.lastName ?? "",
    city: row.city ?? "",
    languages: row.languages,
    yearsOfExperience: row.yearsOfExperience,
    education: row.education ?? "",
    lastPosition: row.lastPosition ?? "",
    skills: row.skills,
    learningPreferences: row.learningPreferences,
    threeMonthGoals: row.threeMonthGoals ?? "",
  };
}

function valuesToRow(values: ProfileValues) {
  const orNull = (text: string) => (text.trim() === "" ? null : text.trim());
  return {
    firstName: orNull(values.firstName),
    lastName: orNull(values.lastName),
    city: orNull(values.city),
    languages: values.languages,
    yearsOfExperience: values.yearsOfExperience,
    education: orNull(values.education),
    lastPosition: orNull(values.lastPosition),
    skills: values.skills,
    learningPreferences: values.learningPreferences,
    threeMonthGoals: orNull(values.threeMonthGoals),
  };
}

/** `field_origins` est typé `FieldOrigin` en base ; on y range aussi `verify:<raison>`. */
function toColumn(origins: StoredOrigins) {
  return origins as Record<string, FieldOrigin>;
}

export async function loadProfilePage(userId: string): Promise<ProfilePageData | null> {
  const row = await db.query.onboarding.findFirst({
    where: eq(onboarding.onboardeeUserId, userId),
    with: {
      team: { columns: { name: true } },
      manager: { columns: { name: true } },
      profile: true,
      cvDocuments: { columns: { id: true, fileName: true }, orderBy: (cv, { desc }) => [desc(cv.createdAt)] },
    },
  });
  if (!row) return null;
  const cv = row.cvDocuments[0] ?? null;
  return {
    onboardingId: row.id,
    status: row.status,
    jobTitle: row.jobTitle ?? "",
    teamName: row.team?.name ?? "",
    managerName: row.manager?.name ?? null,
    cv,
    profile: row.profile
      ? {
          values: rowToValues(row.profile),
          origins: (row.profile.fieldOrigins ?? {}) as StoredOrigins,
          extracted: row.profile.extractedAt !== null,
        }
      : null,
  };
}

/** Lit le CV avec l'IA (ou le repli) et crée le profil prérempli. */
export async function extractAndStoreProfile(onboardingId: string, cvId: string, email: string) {
  const cv = await db.query.cvDocument.findFirst({ where: eq(cvDocument.id, cvId) });
  if (!cv) return null;
  const { data } = await extractCv(cv, email);
  const { values, origins } = extractionToProfile(data);
  await db
    .insert(profile)
    .values({ onboardingId, ...valuesToRow(values), fieldOrigins: toColumn(origins), extractedAt: new Date() })
    .onConflictDoNothing({ target: profile.onboardingId });
  return { values, origins };
}

export async function createEmptyProfile(onboardingId: string) {
  await db
    .insert(profile)
    .values({ onboardingId, ...valuesToRow(EMPTY_PROFILE), fieldOrigins: {} })
    .onConflictDoNothing({ target: profile.onboardingId });
}

/** Remplace le CV : l'ancien et le profil qui en vient sont supprimés, la lecture reprend. */
export async function replaceCv(
  onboardingId: string,
  cv: { fileName: string; mimeType: string; data: Buffer; uploadedByUserId: string },
) {
  await db.transaction(async (tx) => {
    await tx.delete(cvDocument).where(eq(cvDocument.onboardingId, onboardingId));
    await tx.delete(profile).where(eq(profile.onboardingId, onboardingId));
    await tx.insert(cvDocument).values({ onboardingId, ...cv });
  });
}

export async function saveProfile(onboardingId: string, values: ProfileValues, origins: StoredOrigins) {
  const row = { ...valuesToRow(values), fieldOrigins: toColumn(origins) };
  await db
    .insert(profile)
    .values({ onboardingId, ...row })
    .onConflictDoUpdate({ target: profile.onboardingId, set: row });
}

/** Validation : profil enregistré, CV supprimé, parcours en `profile_validated`. */
export async function validateProfile(onboardingId: string, values: ProfileValues, origins: StoredOrigins) {
  const now = new Date();
  const row = { ...valuesToRow(values), fieldOrigins: toColumn(origins), validatedAt: now };
  await db.transaction(async (tx) => {
    await tx
      .insert(profile)
      .values({ onboardingId, ...row })
      .onConflictDoUpdate({ target: profile.onboardingId, set: row });
    await tx.delete(cvDocument).where(eq(cvDocument.onboardingId, onboardingId));
    await tx
      .update(onboarding)
      .set({ status: "profile_validated", profileValidatedAt: now })
      .where(eq(onboarding.id, onboardingId));
  });
}

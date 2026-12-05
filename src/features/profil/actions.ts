"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireRole } from "@/lib/auth/session";

import { EMPTY_PROFILE, LEARNING_PREFERENCES, nextOrigins, type ProfileValues } from "./fields";
import {
  createEmptyProfile,
  loadProfilePage,
  replaceCv,
  saveProfile,
  validateProfile,
  type ProfilePageData,
} from "./store";

const MAX_CV_BYTES = 5 * 1024 * 1024;

export type ProfileActionState = { error: string | null; savedAt: string | null };

/** Parcours de l'onboardé connecté, seulement tant que son profil n'est pas validé. */
async function editableJourney(): Promise<{ data: ProfilePageData; userId: string } | null> {
  const user = await requireRole("onboardee");
  const data = await loadProfilePage(user.id);
  if (!data || data.status !== "invited") return null;
  return { data, userId: user.id };
}

function text(formData: FormData, name: string): string {
  return String(formData.get(name) ?? "").trim();
}

function list(raw: string): string[] {
  return [...new Set(raw.split(/[,\n]/).map((item) => item.trim()).filter(Boolean))];
}

function years(raw: string): number | null {
  const match = raw.match(/\d+/);
  return match ? Number(match[0]) : null;
}

function readValues(formData: FormData): ProfileValues {
  const preferences = formData.getAll("learningPreferences").map(String);
  return {
    firstName: text(formData, "firstName"),
    lastName: text(formData, "lastName"),
    city: text(formData, "city"),
    languages: list(text(formData, "languages")),
    yearsOfExperience: years(text(formData, "yearsOfExperience")),
    education: text(formData, "education"),
    lastPosition: text(formData, "lastPosition"),
    skills: formData.getAll("skills").map(String).filter(Boolean),
    learningPreferences: LEARNING_PREFERENCES.filter((p) => preferences.includes(p)),
    threeMonthGoals: text(formData, "threeMonthGoals"),
  };
}

function withOrigins(data: ProfilePageData, submitted: ProfileValues) {
  const previous = data.profile?.values ?? EMPTY_PROFILE;
  return nextOrigins(previous, submitted, data.profile?.origins ?? {});
}

/** « Enregistrer le brouillon » et « Valider et générer mon parcours » (bouton `intent`). */
export async function submitProfile(_state: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  const journey = await editableJourney();
  if (!journey) redirect("/en-attente");
  const values = readValues(formData);
  const origins = withOrigins(journey.data, values);

  if (formData.get("intent") === "validate") {
    await validateProfile(journey.data.onboardingId, values, origins);
    redirect("/en-attente");
  }
  await saveProfile(journey.data.onboardingId, values, origins);
  revalidatePath("/profil");
  return { error: null, savedAt: new Date().toISOString() };
}

/** Dépôt (ou remplacement) du CV en PDF : la lecture par l'IA se fait au rendu suivant. */
export async function uploadCv(_state: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  const journey = await editableJourney();
  if (!journey) redirect("/en-attente");
  const file = formData.get("cv");
  if (!(file instanceof File) || file.size === 0) return { error: "Choisis un fichier PDF.", savedAt: null };
  if (file.type && file.type !== "application/pdf") return { error: "Le CV doit être un PDF.", savedAt: null };
  if (file.size > MAX_CV_BYTES) return { error: "Le CV ne doit pas dépasser 5 Mo.", savedAt: null };

  await replaceCv(journey.data.onboardingId, {
    fileName: file.name,
    mimeType: "application/pdf",
    data: Buffer.from(await file.arrayBuffer()),
    uploadedByUserId: journey.userId,
  });
  revalidatePath("/profil");
  redirect("/profil");
}

/** « Je n'ai pas de CV sous la main » : formulaire vide. */
export async function startWithoutCv(): Promise<void> {
  const journey = await editableJourney();
  if (!journey) redirect("/en-attente");
  await createEmptyProfile(journey.data.onboardingId);
  revalidatePath("/profil");
  redirect("/profil");
}

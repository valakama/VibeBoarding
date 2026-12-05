"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { cvDocument, onboarding, person, team, user } from "@/db/schema";
import { requireRole } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";

import {
  createOnboardeeCore,
  type CreateOnboardeeResult,
  type CreateRecordsPayload,
  type InvitationDeps,
} from "./create-onboardee-service";
import { MAX_CV_BYTES, type CreateOnboardeeInput, type CvUpload } from "./validation";

async function insertOnboardeeRecords(payload: CreateRecordsPayload) {
  return db.transaction(async (tx) => {
    const [createdPerson] = await tx
      .insert(person)
      .values({
        fullName: payload.fullName,
        jobTitle: payload.jobTitle,
        teamId: payload.teamId,
        managerPersonId: payload.managerPersonId,
        email: payload.email,
      })
      .returning({ id: person.id });

    const userId = crypto.randomUUID();
    await tx.insert(user).values({
      id: userId,
      name: payload.fullName,
      email: payload.email,
      emailVerified: false,
      role: "onboardee",
      teamId: payload.teamId,
      personId: createdPerson.id,
    });

    const [createdOnboarding] = await tx
      .insert(onboarding)
      .values({
        onboardeeUserId: userId,
        managerUserId: payload.managerUserId,
        teamId: payload.teamId,
        jobTitle: payload.jobTitle,
        arrivalDate: payload.arrivalDate,
        status: "invited",
        invitedAt: payload.invitedAt,
      })
      .returning({ id: onboarding.id });

    if (payload.cv) {
      await tx.insert(cvDocument).values({
        onboardingId: createdOnboarding.id,
        fileName: payload.cv.fileName,
        mimeType: payload.cv.mimeType || "application/pdf",
        data: payload.cv.data,
        uploadedByUserId: payload.uploadedByUserId,
      });
    }

    return {
      userId,
      personId: createdPerson.id,
      onboardingId: createdOnboarding.id,
    };
  });
}

const DB_DEPS: InvitationDeps = {
  async findUserByEmail(email) {
    const row = await db.query.user.findFirst({
      columns: { id: true },
      where: sql`lower(${user.email}) = ${email.toLowerCase()}`,
    });
    return row ?? null;
  },
  async findTeamName(teamId) {
    if (!teamId) return null;
    const row = await db.query.team.findFirst({
      columns: { name: true },
      where: eq(team.id, teamId),
    });
    return row?.name ?? null;
  },
  async findManagerJobTitle(personId) {
    if (!personId) return null;
    const row = await db.query.person.findFirst({
      columns: { jobTitle: true },
      where: eq(person.id, personId),
    });
    return row?.jobTitle ?? null;
  },
  createRecords: insertOnboardeeRecords,
  sendInvitationEmail({ to, subject, react }) {
    return sendEmail({ to, subject, react, kind: "invitation" });
  },
};

/** Action serveur réutilisable (#13 manager et #30 admin) : crée compte + organigramme + parcours + CV. */
export async function createOnboardeeAccount(
  input: CreateOnboardeeInput,
): Promise<CreateOnboardeeResult> {
  const actor = await requireRole("manager", "admin");
  const result = await createOnboardeeCore(input, actor, DB_DEPS);
  if (result.ok) {
    revalidatePath("/manager");
    revalidatePath("/admin/comptes");
    revalidatePath("/organigramme");
  }
  return result;
}

async function readCvFromForm(file: FormDataEntryValue | null): Promise<CvUpload | null | string> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_CV_BYTES) return "Le CV ne doit pas dépasser 5 Mo.";
  const buffer = Buffer.from(await file.arrayBuffer());
  return {
    fileName: file.name,
    mimeType: file.type || "application/pdf",
    data: buffer,
  };
}

/** Point d'entrée FormData utilisé par la modale manager (gère l'upload PDF). */
export async function createOnboardeeFromForm(
  formData: FormData,
): Promise<CreateOnboardeeResult> {
  await requireRole("manager", "admin");
  const cv = await readCvFromForm(formData.get("cv"));
  if (typeof cv === "string") return { ok: false, error: cv };

  return createOnboardeeAccount({
    firstName: String(formData.get("firstName") ?? ""),
    lastName: String(formData.get("lastName") ?? ""),
    email: String(formData.get("email") ?? ""),
    jobTitle: String(formData.get("jobTitle") ?? ""),
    arrivalDate: String(formData.get("arrivalDate") ?? ""),
    sendInvitation: formData.get("sendInvitation") === "on",
    cv,
  });
}

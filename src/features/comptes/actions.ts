"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { onboarding, person, team, user } from "@/db/schema";
import { createOnboardeeAccount } from "@/features/invitation/actions";
import type { CreateOnboardeeResult } from "@/features/invitation/create-onboardee-service";
import { InvitationEmail, invitationSubject } from "@/features/invitation/emails/InvitationEmail";
import { buildInvitationLink, MAX_CV_BYTES, type CvUpload } from "@/features/invitation/validation";
import { requireRole } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";

export type AccountActionResult = { ok: true; message: string } | { ok: false; error: string };

const PAGE = "/admin/comptes";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

async function emailTaken(email: string): Promise<boolean> {
  const row = await db.query.user.findFirst({ columns: { id: true }, where: sql`lower(${user.email}) = ${email}` });
  return Boolean(row);
}

type ManagerInput = { firstName: string; lastName: string; email: string; jobTitle: string; teamId: string };

function readManagerInput(form: FormData): ManagerInput | string {
  const input = {
    firstName: field(form, "firstName"),
    lastName: field(form, "lastName"),
    email: field(form, "email").toLowerCase(),
    jobTitle: field(form, "jobTitle"),
    teamId: field(form, "teamId"),
  };
  if (!input.firstName || !input.lastName) return "Le prénom et le nom sont requis.";
  if (!EMAIL_RE.test(input.email)) return "L'e-mail professionnel n'est pas valide.";
  if (!input.teamId) return "Choisis l'équipe dont il devient manager.";
  return input;
}

/** Crée un manager : compte, fiche d'organigramme, et il devient le manager de l'équipe choisie. */
export async function createManagerFromForm(form: FormData): Promise<AccountActionResult> {
  const admin = await requireRole("admin");
  const input = readManagerInput(form);
  if (typeof input === "string") return { ok: false, error: input };
  if (await emailTaken(input.email)) return { ok: false, error: "Un compte existe déjà avec cet e-mail professionnel." };

  const chosenTeam = await db.query.team.findFirst({ columns: { id: true, name: true }, where: eq(team.id, input.teamId) });
  if (!chosenTeam) return { ok: false, error: "Cette équipe n'existe pas." };

  const fullName = `${input.firstName} ${input.lastName}`;
  await db.transaction(async (tx) => {
    const [created] = await tx
      .insert(person)
      .values({
        fullName,
        jobTitle: input.jobTitle || `Responsable ${chosenTeam.name}`,
        teamId: chosenTeam.id,
        managerPersonId: admin.personId,
        email: input.email,
      })
      .returning({ id: person.id });
    const userId = crypto.randomUUID();
    await tx.insert(user).values({
      id: userId,
      name: fullName,
      email: input.email,
      emailVerified: false,
      role: "manager",
      teamId: chosenTeam.id,
      personId: created.id,
    });
    await tx.update(team).set({ managerUserId: userId }).where(eq(team.id, chosenTeam.id));
  });

  revalidatePath(PAGE);
  revalidatePath("/organigramme");
  return { ok: true, message: `${fullName} est maintenant manager de l'équipe ${chosenTeam.name}.` };
}

async function readCv(file: FormDataEntryValue | null): Promise<CvUpload | null | string> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_CV_BYTES) return "Le CV ne doit pas dépasser 5 Mo.";
  return { fileName: file.name, mimeType: file.type || "application/pdf", data: Buffer.from(await file.arrayBuffer()) };
}

/** Rattache la fiche d'organigramme de l'onboardé à son vrai manager (le service #13 la rattache à l'auteur). */
async function attachToManager(onboardeeUserId: string, managerUserId: string | null) {
  if (!managerUserId) return;
  const [onboardee, manager] = await Promise.all([
    db.query.user.findFirst({ columns: { personId: true }, where: eq(user.id, onboardeeUserId) }),
    db.query.user.findFirst({ columns: { personId: true }, where: eq(user.id, managerUserId) }),
  ]);
  if (!onboardee?.personId || !manager?.personId) return;
  await db.update(person).set({ managerPersonId: manager.personId }).where(eq(person.id, onboardee.personId));
}

/** Crée un onboardé dans l'équipe et chez le manager choisis, via le service de la modale manager (#13). */
export async function createOnboardeeFromAdminForm(form: FormData): Promise<CreateOnboardeeResult> {
  await requireRole("admin");
  const cv = await readCv(form.get("cv"));
  if (typeof cv === "string") return { ok: false, error: cv };
  const teamId = field(form, "teamId");
  const managerUserId = field(form, "managerUserId");
  if (!teamId) return { ok: false, error: "Choisis l'équipe de l'onboardé." };
  if (!managerUserId) return { ok: false, error: "Choisis son manager." };

  const result = await createOnboardeeAccount({
    firstName: field(form, "firstName"),
    lastName: field(form, "lastName"),
    email: field(form, "email"),
    jobTitle: field(form, "jobTitle"),
    arrivalDate: field(form, "arrivalDate"),
    teamId,
    managerUserId,
    sendInvitation: form.get("sendInvitation") === "on",
    cv,
  });
  if (result.ok) {
    await attachToManager(result.userId, managerUserId);
    revalidatePath(PAGE);
  }
  return result;
}

/** Renvoie l'e-mail d'invitation d'un onboardé encore « invité ». */
export async function resendInvitation(onboardingId: string): Promise<AccountActionResult> {
  const admin = await requireRole("admin");
  const journey = await db.query.onboarding.findFirst({
    where: eq(onboarding.id, onboardingId),
    columns: { id: true, status: true, jobTitle: true, arrivalDate: true },
    with: {
      onboardee: { columns: { name: true, email: true } },
      manager: { columns: { name: true } },
      team: { columns: { name: true } },
      cvDocuments: { columns: { id: true }, limit: 1 },
    },
  });
  if (!journey || journey.status !== "invited") return { ok: false, error: "Cet onboardé n'attend plus d'invitation." };

  const managerName = journey.manager?.name ?? admin.name;
  await sendEmail({
    to: journey.onboardee.email,
    subject: invitationSubject(managerName),
    kind: "invitation",
    react: InvitationEmail({
      onboardeeFirstName: journey.onboardee.name.split(" ")[0],
      managerName,
      teamName: journey.team?.name ?? null,
      jobTitle: journey.jobTitle ?? "",
      arrivalDate: journey.arrivalDate ?? "",
      hasCv: journey.cvDocuments.length > 0,
      invitationUrl: buildInvitationLink(journey.id),
    }),
  });
  await db.update(onboarding).set({ invitedAt: new Date() }).where(eq(onboarding.id, journey.id));
  revalidatePath(PAGE);
  return { ok: true, message: `Invitation renvoyée à ${journey.onboardee.email}.` };
}

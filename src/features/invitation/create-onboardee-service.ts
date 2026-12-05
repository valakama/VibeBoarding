import type { CurrentUser } from "@/lib/auth/session";
import type { SendEmailResult } from "@/lib/email";

import { InvitationEmail, invitationSubject } from "./emails/InvitationEmail";
import {
  buildInvitationLink,
  validateOnboardeeInput,
  type CreateOnboardeeInput,
  type CvUpload,
} from "./validation";

export type CreateRecordsPayload = {
  fullName: string;
  email: string;
  jobTitle: string;
  arrivalDate: string;
  teamId: string | null;
  managerUserId: string | null;
  managerPersonId: string | null;
  uploadedByUserId: string;
  invitedAt: Date | null;
  cv: CvUpload | null;
};

export type CreatedRecords = {
  userId: string;
  personId: string;
  onboardingId: string;
};

export type InvitationDeps = {
  findUserByEmail: (email: string) => Promise<{ id: string } | null>;
  findTeamName: (teamId: string | null) => Promise<string | null>;
  findManagerJobTitle: (personId: string | null) => Promise<string | null>;
  createRecords: (payload: CreateRecordsPayload) => Promise<CreatedRecords>;
  sendInvitationEmail: (args: {
    to: string;
    subject: string;
    react: React.ReactElement;
  }) => Promise<SendEmailResult>;
};

export type CreateOnboardeeResult =
  | { ok: true; userId: string; onboardingId: string; invitationSent: boolean }
  | { ok: false; error: string };

async function dispatchInvitationEmail(args: {
  data: { firstName: string; email: string; jobTitle: string; arrivalDate: string; cv: CvUpload | null };
  actor: CurrentUser;
  teamId: string | null;
  onboardingId: string;
  deps: InvitationDeps;
}) {
  const { data, actor, teamId, onboardingId, deps } = args;
  const [teamName, managerRole] = await Promise.all([
    deps.findTeamName(teamId),
    deps.findManagerJobTitle(actor.personId),
  ]);
  await deps.sendInvitationEmail({
    to: data.email,
    subject: invitationSubject(actor.name),
    react: InvitationEmail({
      onboardeeFirstName: data.firstName,
      managerName: actor.name,
      managerRole,
      teamName,
      jobTitle: data.jobTitle,
      arrivalDate: data.arrivalDate,
      hasCv: Boolean(data.cv),
      invitationUrl: buildInvitationLink(onboardingId),
    }),
  });
}

export async function createOnboardeeCore(
  input: CreateOnboardeeInput,
  actor: CurrentUser,
  deps: InvitationDeps,
): Promise<CreateOnboardeeResult> {
  const validated = validateOnboardeeInput(input);
  if (!validated.ok) return validated;

  const data = validated.data;
  if (await deps.findUserByEmail(data.email)) {
    return { ok: false, error: "Un compte existe déjà avec cet e-mail professionnel." };
  }

  const isManager = actor.role === "manager";
  const teamId = isManager ? actor.teamId : (data.teamId ?? actor.teamId);
  const managerUserId = isManager ? actor.id : (data.managerUserId ?? actor.id);

  const created = await deps.createRecords({
    fullName: data.fullName,
    email: data.email,
    jobTitle: data.jobTitle,
    arrivalDate: data.arrivalDate,
    teamId,
    managerUserId,
    managerPersonId: actor.personId,
    uploadedByUserId: actor.id,
    invitedAt: data.sendInvitation ? new Date() : null,
    cv: data.cv,
  });

  if (data.sendInvitation) {
    await dispatchInvitationEmail({ data, actor, teamId, onboardingId: created.onboardingId, deps });
  }

  return {
    ok: true,
    userId: created.userId,
    onboardingId: created.onboardingId,
    invitationSent: data.sendInvitation,
  };
}

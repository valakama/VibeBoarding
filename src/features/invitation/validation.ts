export const MAX_CV_BYTES = 5 * 1024 * 1024;

export type CvUpload = {
  fileName: string;
  mimeType: string;
  data: Buffer;
};

export type CreateOnboardeeInput = {
  firstName: string;
  lastName: string;
  email: string;
  jobTitle: string;
  arrivalDate: string;
  teamId?: string | null;
  managerUserId?: string | null;
  sendInvitation: boolean;
  cv?: CvUpload | null;
};

export type ValidatedOnboardeeInput = {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  jobTitle: string;
  arrivalDate: string;
  teamId: string | null;
  managerUserId: string | null;
  sendInvitation: boolean;
  cv: CvUpload | null;
};

export type ValidationResult =
  | { ok: true; data: ValidatedOnboardeeInput }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PDF_SIGNATURE = "%PDF-";

/** Juge le fichier sur ses premiers octets, jamais sur le nom ou le type déclarés. */
function hasPdfSignature(data: Buffer): boolean {
  return data.subarray(0, PDF_SIGNATURE.length).toString("latin1") === PDF_SIGNATURE;
}

function validateCv(cv: CvUpload | null | undefined): string | null {
  if (!cv) return null;
  if (cv.data.byteLength > MAX_CV_BYTES) {
    return "Le CV ne doit pas dépasser 5 Mo.";
  }
  if (!hasPdfSignature(cv.data)) return "Le CV doit être un fichier PDF.";
  return null;
}

export function validateOnboardeeInput(input: CreateOnboardeeInput): ValidationResult {
  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const email = input.email.trim().toLowerCase();
  const jobTitle = input.jobTitle.trim();
  const arrivalDate = input.arrivalDate.trim();

  if (!firstName || !lastName) {
    return { ok: false, error: "Le prénom et le nom sont requis." };
  }
  if (!EMAIL_RE.test(email)) {
    return { ok: false, error: "L'e-mail professionnel n'est pas valide." };
  }
  if (!jobTitle) {
    return { ok: false, error: "Le poste est requis." };
  }
  if (!arrivalDate) {
    return { ok: false, error: "La date d'arrivée est requise." };
  }

  const cvError = validateCv(input.cv);
  if (cvError) return { ok: false, error: cvError };

  return {
    ok: true,
    data: {
      firstName,
      lastName,
      fullName: `${firstName} ${lastName}`,
      email,
      jobTitle,
      arrivalDate,
      teamId: input.teamId ?? null,
      managerUserId: input.managerUserId ?? null,
      sendInvitation: Boolean(input.sendInvitation),
      cv: input.cv ? { ...input.cv, mimeType: "application/pdf" } : null,
    },
  };
}

export function buildInvitationLink(onboardingId: string, appUrl?: string): string {
  const base = (appUrl ?? process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
  return `${base}/connexion?invite=${encodeURIComponent(onboardingId)}`;
}

export function formatArrivalDateFr(isoDate: string): string {
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(parsed);
}

import { hasPdfSignature, MAX_CV_BYTES } from "@/lib/files/pdf";

export type CvUploadCheckInput = {
  size: number;
  type: string;
  data: Uint8Array;
};

/** Contrôle un CV déposé par l'onboardé : vide, type déclaré, taille, puis signature PDF. */
export function checkCvUpload({ size, type, data }: CvUploadCheckInput): string | null {
  if (size === 0) return "Choisis un fichier PDF.";
  if (type && type !== "application/pdf") return "Le CV doit être un PDF.";
  if (size > MAX_CV_BYTES) return "Le CV ne doit pas dépasser 5 Mo.";
  if (!hasPdfSignature(data)) return "Le CV doit être un PDF.";
  return null;
}

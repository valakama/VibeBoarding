export const MAX_CV_BYTES = 5 * 1024 * 1024;

// Octets ASCII de l'en-tête PDF "%PDF-".
const PDF_SIGNATURE_BYTES = [0x25, 0x50, 0x44, 0x46, 0x2d] as const;

/** Juge le fichier sur ses premiers octets, jamais sur le nom ou le type déclarés. */
export function hasPdfSignature(data: Uint8Array): boolean {
  if (data.byteLength < PDF_SIGNATURE_BYTES.length) return false;
  return PDF_SIGNATURE_BYTES.every((byte, index) => data[index] === byte);
}

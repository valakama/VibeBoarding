export const MAX_CONTEXT_TITLE = 120;

export type ContextBlockInput = { title: string; content: string };
export type ContextBlockParse = { ok: true; value: ContextBlockInput } | { ok: false; error: string };

/** Valide un bloc de contexte saisi par l'admin (titre + texte). */
export function parseContextBlockInput(input: ContextBlockInput): ContextBlockParse {
  const title = input.title.trim();
  const content = input.content.trim();
  if (!title) return { ok: false, error: "Donne un titre au bloc." };
  if (title.length > MAX_CONTEXT_TITLE) {
    return { ok: false, error: `Le titre ne doit pas dépasser ${MAX_CONTEXT_TITLE} caractères.` };
  }
  if (!content) return { ok: false, error: "Écris le contenu du bloc." };
  return { ok: true, value: { title, content } };
}

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { ContentBlockParam, OutputConfig } from "@anthropic-ai/sdk/resources/messages";
import type { z } from "zod";

const DEFAULT_MODEL = "claude-opus-5-5";
const DEFAULT_MAX_TOKENS = 16_000;
const DEFAULT_TIMEOUT_MS = 60_000;

/** Ce dont generateStructured a besoin du SDK : injectable dans les tests. */
export type StructuredClient = { messages: Pick<Anthropic["messages"], "parse"> };

export type GenerateStructuredParams<T> = {
  system: string;
  /** Texte, ou blocs (texte, PDF via `pdfDocument`). */
  content: string | ContentBlockParam[];
  schema: z.ZodType<T>;
  /** `low` pour une extraction, `medium` pour une génération. */
  effort: NonNullable<OutputConfig["effort"]>;
  /** Donnée renvoyée si l'IA n'est pas disponible : la démo ne casse jamais. */
  fallback: () => T;
  maxTokens?: number;
  timeoutMs?: number;
};

export type StructuredResult<T> = { data: T; source: "ai" | "fallback" };

let defaultClient: Anthropic | undefined;

/**
 * Sans argument : le SDK trouve seul ANTHROPIC_API_KEY ou la connexion `ant auth login`.
 * Créé à la demande, jamais au chargement du module.
 */
function getDefaultClient(): StructuredClient {
  defaultClient ??= new Anthropic();
  return defaultClient;
}

export function pdfDocument(base64: string): ContentBlockParam {
  return {
    type: "document",
    source: { type: "base64", media_type: "application/pdf", data: base64 },
  };
}

export async function generateStructured<T>(
  params: GenerateStructuredParams<T>,
  deps: { client?: StructuredClient } = {},
): Promise<StructuredResult<T>> {
  const client = deps.client ?? getDefaultClient();
  try {
    const message = await client.messages.parse(
      {
        model: process.env.ANTHROPIC_MODEL || DEFAULT_MODEL,
        max_tokens: params.maxTokens ?? DEFAULT_MAX_TOKENS,
        system: params.system,
        messages: [{ role: "user", content: params.content }],
        output_config: { format: zodOutputFormat(params.schema), effort: params.effort },
      },
      { timeout: params.timeoutMs ?? DEFAULT_TIMEOUT_MS, maxRetries: 1 },
    );
    if (message.stop_reason === "refusal") return fallBack(params, "refus", message.stop_reason);
    if (message.parsed_output == null) return fallBack(params, "sortie vide", message.stop_reason);
    return { data: message.parsed_output as T, source: "ai" };
  } catch (error) {
    return fallBack(params, failureReason(error), error);
  }
}

function failureReason(error: unknown): string {
  if (error instanceof Anthropic.CredentialsError) return "auth : aucun identifiant";
  if (error instanceof Anthropic.AuthenticationError) return "auth : identifiant refusé";
  if (error instanceof Anthropic.APIConnectionTimeoutError) return "délai dépassé";
  return "erreur d'appel";
}

function fallBack<T>(
  params: GenerateStructuredParams<T>,
  reason: string,
  detail: unknown,
): StructuredResult<T> {
  console.warn(`[ai] repli (${reason})`, detail);
  return { data: params.fallback(), source: "fallback" };
}

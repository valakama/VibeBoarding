// @vitest-environment node
import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { generateStructured, pdfDocument, type StructuredClient } from "./generate-structured";

const schema = z.object({ answer: z.number() });
const fallback = () => ({ answer: -1 });

function fakeClient(parse: (...args: unknown[]) => unknown) {
  return { messages: { parse: vi.fn(parse) } } as unknown as StructuredClient & {
    messages: { parse: ReturnType<typeof vi.fn> };
  };
}

function okResponse(parsed: unknown, stopReason = "end_turn") {
  return async () => ({ stop_reason: stopReason, parsed_output: parsed, content: [] });
}

function baseParams() {
  return {
    system: "Tu réponds en JSON.",
    content: "Combien font 2 + 2 ?",
    schema,
    effort: "low" as const,
    fallback,
  };
}

describe("generateStructured", () => {
  it("renvoie la sortie de l'IA quand elle est valide", async () => {
    vi.stubEnv("ANTHROPIC_MODEL", "");
    const client = fakeClient(okResponse({ answer: 4 }));

    const result = await generateStructured(baseParams(), { client });

    expect(result).toEqual({ data: { answer: 4 }, source: "ai" });
    const [params, options] = client.messages.parse.mock.calls[0];
    expect(params).toMatchObject({
      model: "claude-opus-5-5",
      max_tokens: 16_000,
      system: "Tu réponds en JSON.",
      messages: [{ role: "user", content: "Combien font 2 + 2 ?" }],
      output_config: { effort: "low" },
    });
    expect(params.output_config.format).toBeDefined();
    expect(options).toEqual({ timeout: 60_000, maxRetries: 1 });
  });

  it("utilise ANTHROPIC_MODEL, maxTokens et timeoutMs quand ils sont fournis", async () => {
    vi.stubEnv("ANTHROPIC_MODEL", "claude-haiku-5-5");
    const client = fakeClient(okResponse({ answer: 4 }));

    await generateStructured({ ...baseParams(), maxTokens: 2_000, timeoutMs: 5_000 }, { client });

    const [params, options] = client.messages.parse.mock.calls[0];
    expect(params).toMatchObject({ model: "claude-haiku-5-5", max_tokens: 2_000 });
    expect(options).toEqual({ timeout: 5_000, maxRetries: 1 });
  });

  it("transmet tels quels des blocs texte et PDF", async () => {
    const client = fakeClient(okResponse({ answer: 4 }));
    const content = [pdfDocument("JVBERi0x"), { type: "text" as const, text: "Lis ce CV." }];

    await generateStructured({ ...baseParams(), content }, { client });

    const [params] = client.messages.parse.mock.calls[0];
    expect(params.messages).toEqual([{ role: "user", content }]);
  });

  it.each([
    ["aucun identifiant", new Anthropic.CredentialsError("Could not resolve authentication method")],
    ["clé refusée", new Anthropic.AuthenticationError(401, {}, "invalid x-api-key", new Headers())],
    ["délai dépassé", new Anthropic.APIConnectionTimeoutError()],
    ["autre erreur", new Error("boum")],
  ])("renvoie le repli si l'appel échoue (%s)", async (_label, error) => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = fakeClient(async () => {
      throw error;
    });

    const result = await generateStructured(baseParams(), { client });

    expect(result).toEqual({ data: { answer: -1 }, source: "fallback" });
  });

  it("renvoie le repli si le modèle refuse", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = fakeClient(okResponse({ answer: 4 }, "refusal"));

    expect(await generateStructured(baseParams(), { client })).toEqual({
      data: { answer: -1 },
      source: "fallback",
    });
  });

  it("renvoie le repli si la sortie structurée est vide", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = fakeClient(okResponse(null));

    expect(await generateStructured(baseParams(), { client })).toEqual({
      data: { answer: -1 },
      source: "fallback",
    });
  });

  it("signale la cause du repli dans un avertissement", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const client = fakeClient(async () => {
      throw new Anthropic.CredentialsError("no creds");
    });

    await generateStructured(baseParams(), { client });

    expect(warn).toHaveBeenCalledWith(expect.stringContaining("auth : aucun identifiant"), expect.anything());
  });
});

describe("pdfDocument", () => {
  it("construit un bloc document PDF en base64", async () => {
    const { pdfDocument } = await import("./generate-structured");

    expect(pdfDocument("JVBERi0=")).toEqual({
      type: "document",
      source: { type: "base64", media_type: "application/pdf", data: "JVBERi0=" },
    });
  });
});

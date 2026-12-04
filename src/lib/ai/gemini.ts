// Server-only Gemini adapter. Gemini never touches MongoDB or the filesystem:
// callers pass in the minimum context, and validated output is returned to them.
import { DEFAULT_GEMINI_MODEL } from "@/lib/config";
import { redact, requireEnv } from "@/lib/server/env";
import {
  AiError,
  type GenerateStructuredRequest,
  type GenerateStructuredResult,
  type HealthResult,
  type TextGenerationProvider,
} from "./provider";

const BASE_URL = "https://generativelanguage.googleapis.com/v1beta";
const DEFAULT_TIMEOUT_MS = 90_000;
const MAX_ATTEMPTS = 3; // for temporary failures
const BACKOFF_MS = [1_000, 3_000];

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
  error?: { message?: string; status?: string };
};

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  return fenced ? fenced[1]! : trimmed;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function callGemini(
  model: string,
  body: unknown,
  timeoutMs: number,
): Promise<GeminiResponse> {
  const apiKey = requireEnv("GEMINI_API_KEY");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // The key goes in a header, never in the URL, so it cannot end up in logs.
    const response = await fetch(`${BASE_URL}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    if (!response.ok) {
      const text = redact((await response.text().catch(() => "")).replace(/\s+/g, " ").slice(0, 300));
      console.error(`[gemini] HTTP ${response.status} ${text}`);
      if (response.status === 429)
        throw new AiError("rate_limited", "Gemini is rate limiting requests. Try again shortly.", 429, true);
      if (response.status === 404)
        throw new AiError("provider_error", `Gemini model "${model}" is not available for this key. Choose another model.`, 404);
      if (response.status === 400 || response.status === 401 || response.status === 403)
        throw new AiError("provider_error", `Gemini rejected the request (${response.status}). Check the API key and model.`, response.status);
      throw new AiError("provider_error", `Gemini error (${response.status}).`, response.status, response.status >= 500);
    }
    return (await response.json()) as GeminiResponse;
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (controller.signal.aborted) throw new AiError("timeout", "Gemini took too long to respond.", 504, true);
    throw new AiError("network", "Could not reach Gemini.", 502, true);
  } finally {
    clearTimeout(timer);
  }
}

async function callWithRetry(model: string, body: unknown, timeoutMs: number): Promise<GeminiResponse> {
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      return await callGemini(model, body, timeoutMs);
    } catch (error) {
      lastError = error;
      if (!(error instanceof AiError) || !error.retryable || attempt === MAX_ATTEMPTS - 1) throw error;
      await sleep(BACKOFF_MS[attempt] ?? 3_000);
    }
  }
  throw lastError;
}

function readText(data: GeminiResponse): string {
  if (data.promptFeedback?.blockReason)
    throw new AiError("blocked", "Gemini blocked this request. Rephrase the idea or instruction.", 422);
  const candidate = data.candidates?.[0];
  // Skip "thought" parts: only the final answer is data.
  const text =
    candidate?.content?.parts
      ?.filter((p) => !p.thought)
      .map((p) => p.text ?? "")
      .join("") ?? "";
  if (!text.trim()) {
    if (candidate?.finishReason === "SAFETY")
      throw new AiError("blocked", "Gemini blocked this response. Rephrase the idea or instruction.", 422);
    throw new AiError("empty", "Gemini returned an empty response.", 502, true);
  }
  return text;
}

export class GeminiProvider implements TextGenerationProvider {
  readonly id = "gemini";

  async healthCheck(): Promise<HealthResult> {
    let apiKey: string;
    try {
      apiKey = requireEnv("GEMINI_API_KEY");
    } catch {
      return { ok: false, detail: "GEMINI_API_KEY is not configured." };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8_000);
    try {
      // Listing models needs no generation, so it costs nothing.
      const response = await fetch(`${BASE_URL}/models?pageSize=100`, {
        headers: { "x-goog-api-key": apiKey },
        signal: controller.signal,
      });
      if (!response.ok) return { ok: false, detail: `Gemini returned HTTP ${response.status}. Check the API key.` };
      const data = (await response.json()) as { models?: { supportedGenerationMethods?: string[] }[] };
      const count = (data.models ?? []).filter((m) => m.supportedGenerationMethods?.includes("generateContent")).length;
      return { ok: true, detail: `Key accepted. ${count}+ text models available.`, modelCount: count };
    } catch {
      return { ok: false, detail: controller.signal.aborted ? "Gemini did not respond in time." : "Could not reach Gemini." };
    } finally {
      clearTimeout(timer);
    }
  }

  async generateStructured<T>(request: GenerateStructuredRequest<T>): Promise<GenerateStructuredResult<T>> {
    const model = (request.model ?? DEFAULT_GEMINI_MODEL).trim();
    const timeoutMs = request.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    const started = Date.now();
    let inputTokens = 0;
    let outputTokens = 0;
    let attempts = 0;

    const baseContents = [{ role: "user", parts: [{ text: request.userContent }] }];
    let repairNote = "";
    // Thinking models spend part of this budget on hidden reasoning, so a small limit can cut the answer off.
    let maxOutputTokens = request.maxOutputTokens ?? 8192;

    // One normal attempt plus one repair attempt if the output is not valid (FR-091).
    for (let round = 0; round < 2; round++) {
      attempts++;
      const data = await callWithRetry(
        model,
        {
          systemInstruction: { parts: [{ text: request.systemPrompt }] },
          contents: repairNote
            ? [...baseContents, { role: "user", parts: [{ text: repairNote }] }]
            : baseContents,
          generationConfig: {
            responseMimeType: "application/json",
            temperature: request.temperature ?? 0.9,
            maxOutputTokens,
          },
        },
        timeoutMs,
      );
      inputTokens += data.usageMetadata?.promptTokenCount ?? 0;
      outputTokens += data.usageMetadata?.candidatesTokenCount ?? 0;

      const text = readText(data);
      const truncated = data.candidates?.[0]?.finishReason === "MAX_TOKENS";
      let problem: string;
      if (truncated) {
        // Retry once with a larger budget instead of trying to repair half a document.
        maxOutputTokens = Math.min(maxOutputTokens * 4, 32_768);
        problem = "the response was cut off before it finished";
        repairNote = `Your previous reply was cut off. Reply again with the complete JSON only, and keep any reasoning brief.`;
        continue;
      }
      try {
        const parsed = request.schema.safeParse(JSON.parse(extractJson(text)));
        if (parsed.success) {
          return {
            data: parsed.data,
            model,
            inputTokens: inputTokens || null,
            outputTokens: outputTokens || null,
            latencyMs: Date.now() - started,
            attempts,
          };
        }
        problem = parsed.error.issues
          .slice(0, 5)
          .map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`)
          .join("; ");
      } catch {
        problem = "the response was not valid JSON";
      }
      repairNote = `Your previous reply was rejected because ${problem}. Reply again with only valid JSON that follows the required structure.`;
    }
    throw new AiError("invalid_response", "Gemini returned a response that did not match the expected structure.", 502);
  }
}

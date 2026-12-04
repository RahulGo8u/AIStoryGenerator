// Provider-independent text generation interface (FR-088).
// Feature code depends on this, never on a vendor SDK or URL. The video-generation
// platform is a separate concept and is not modelled here.
import type { ZodType } from "zod";

export type AiErrorKind =
  | "not_configured"
  | "rate_limited"
  | "timeout"
  | "network"
  | "blocked"
  | "empty"
  | "invalid_response"
  | "provider_error";

export class AiError extends Error {
  constructor(
    public readonly kind: AiErrorKind,
    message: string,
    public readonly status?: number,
    public readonly retryable = false,
  ) {
    super(message);
    this.name = "AiError";
  }
}

export type GenerateStructuredRequest<T> = {
  /** Stable name of the operation, used for logging and cost tracking (for example "idea-generation"). */
  operation: string;
  /** Instructions that define the role and rules for the model. */
  systemPrompt: string;
  /** The task and the minimum context required for it. */
  userContent: string;
  /** The output is validated against this schema before it is returned. */
  schema: ZodType<T>;
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
};

export type GenerateStructuredResult<T> = {
  data: T;
  model: string;
  inputTokens: number | null;
  outputTokens: number | null;
  latencyMs: number;
  /** 1 means the first attempt was valid. 2 means a repair attempt was needed. */
  attempts: number;
};

export type HealthResult = { ok: boolean; detail: string; modelCount?: number };

export interface TextGenerationProvider {
  readonly id: string;
  healthCheck(): Promise<HealthResult>;
  generateStructured<T>(request: GenerateStructuredRequest<T>): Promise<GenerateStructuredResult<T>>;
}

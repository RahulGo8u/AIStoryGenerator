import { GeminiProvider } from "./gemini";
import type { TextGenerationProvider } from "./provider";

let provider: TextGenerationProvider | undefined;

/** The one place that decides which provider is used. Other providers can be added here later. */
export function getTextProvider(): TextGenerationProvider {
  return (provider ??= new GeminiProvider());
}

export * from "./provider";

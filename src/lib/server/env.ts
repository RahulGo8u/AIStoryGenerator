// Server-only. Never import from client components or files with "use client".
import { REQUIRED_ENV, type RequiredEnvName } from "@/lib/config";

if (typeof window !== "undefined") {
  throw new Error("env.ts must only be imported on the server.");
}

/** Values that mean "not filled in yet", copied from .env.example. */
const PLACEHOLDERS = ["your-gemini-api-key"];

function isFilled(value: string | undefined): value is string {
  const v = value?.trim();
  if (!v) return false;
  if (PLACEHOLDERS.includes(v)) return false;
  if (/<[^>]+>/.test(v)) return false; // for example mongodb+srv://<user>:<password>@...
  return true;
}

export class ConfigError extends Error {
  constructor(public readonly missing: RequiredEnvName[]) {
    super(`Missing configuration: ${missing.join(", ")}. Add it to .env.local (see .env.example).`);
    this.name = "ConfigError";
  }
}

/** Which variables are configured. Names and booleans only, never values. */
export function envStatus(): { name: RequiredEnvName; configured: boolean }[] {
  return REQUIRED_ENV.map((name) => ({ name, configured: isFilled(process.env[name]) }));
}

export function requireEnv(name: RequiredEnvName): string {
  const value = process.env[name];
  if (!isFilled(value)) throw new ConfigError([name]);
  return value.trim();
}

/** Remove anything that could be a secret from text that may be shown or logged. */
export function redact(text: string): string {
  let out = text;
  for (const name of REQUIRED_ENV) {
    const v = process.env[name]?.trim();
    if (v && name !== "MONGODB_DATABASE" && v.length > 6) out = out.split(v).join("<redacted>");
  }
  return out
    .replace(/mongodb(\+srv)?:\/\/[^\s"']+/gi, "<mongodb-uri>")
    .replace(/AQ\.[A-Za-z0-9_-]{10,}/g, "<api-key>")
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, "<api-key>");
}

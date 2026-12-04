// Server-only health checks for the Status page (FR-099). Reports names and results, never secret values.
import { access, constants } from "node:fs/promises";
import path from "node:path";
import { UPLOADS_DIR } from "@/lib/config";
import { getTextProvider } from "@/lib/ai";
import { getDb } from "./db";
import { envStatus, redact } from "./env";

export type CheckState = "ok" | "warn" | "fail";
export type Check = { id: string; label: string; state: CheckState; detail: string };

async function checkEnv(): Promise<Check[]> {
  return envStatus().map(({ name, configured }) => ({
    id: `env-${name}`,
    label: name,
    state: configured ? "ok" : "fail",
    detail: configured ? "Configured." : "Missing. Add it to .env.local (see .env.example).",
  }));
}

async function checkMongo(): Promise<Check> {
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    const [series, characters] = await Promise.all([
      db.collection("series").countDocuments(),
      db.collection("characters").countDocuments(),
    ]);
    return {
      id: "mongo",
      label: "MongoDB Atlas",
      state: "ok",
      detail: `Connected to database "${db.databaseName}". ${series} series, ${characters} characters.`,
    };
  } catch (error) {
    const raw = error instanceof Error ? error.message : "Unknown error";
    const hint = /ip|whitelist|allowlist|ENOTFOUND|timed out|Server selection/i.test(raw)
      ? " The current IP address may not be on the Atlas network allowlist."
      : "";
    return { id: "mongo", label: "MongoDB Atlas", state: "fail", detail: `${redact(raw).slice(0, 160)}${hint}` };
  }
}

async function checkGemini(): Promise<Check> {
  const result = await getTextProvider().healthCheck();
  return { id: "gemini", label: "Google Gemini API", state: result.ok ? "ok" : "fail", detail: result.detail };
}

async function checkUploads(): Promise<Check> {
  const dir = path.resolve(process.cwd(), UPLOADS_DIR);
  try {
    await access(dir, constants.W_OK);
    return { id: "uploads", label: "Reference image folder", state: "ok", detail: `${UPLOADS_DIR}/ exists and is writable.` };
  } catch {
    return {
      id: "uploads",
      label: "Reference image folder",
      state: "warn",
      detail: `${UPLOADS_DIR}/ does not exist yet. It is created when the first photo is uploaded.`,
    };
  }
}

export async function runChecks(): Promise<Check[]> {
  const [env, mongo, gemini, uploads] = await Promise.all([checkEnv(), checkMongo(), checkGemini(), checkUploads()]);
  return [...env, mongo, gemini, uploads];
}

// Non-secret application constants. Anything the user should be able to change later
// (models, limits, durations) is meant to move into settings stored in MongoDB.

/** Names of the environment variables the app needs. Values are never read here. */
export const REQUIRED_ENV = ["GEMINI_API_KEY", "MONGODB_URI", "MONGODB_DATABASE"] as const;
export type RequiredEnvName = (typeof REQUIRED_ENV)[number];

/** Folder for uploaded reference images, relative to the project root. Git-ignored. */
export const UPLOADS_DIR = "data/uploads";

/**
 * Model used until per-operation model settings exist (FR-063).
 * "-latest" aliases are kept current by Google, so they do not expire like pinned names.
 * Checked on 4 December 2026 with real requests: gemini-flash-latest, gemini-pro-latest, gemini-3.5-flash,
 * gemini-3.5-flash-lite, gemini-3.6-flash and gemini-3.1-pro-preview respond. The gemini-2.5-* models appear
 * in the model list but return 404 "no longer available to new users", so the list alone is not proof.
 */
export const DEFAULT_GEMINI_MODEL = "gemini-flash-latest";

/** Slug of the series that is seeded on first run (FR-001). */
export const DESI_SOCIETY_SLUG = "desi-society";

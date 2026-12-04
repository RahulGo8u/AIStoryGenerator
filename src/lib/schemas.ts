import { z } from "zod";
import { PROMPT_SECTIONS } from "./prompt-sections";

// Shapes of stored documents (FRD section H). Dates are stored as BSON dates.

const sectionKeys = PROMPT_SECTIONS.map((s) => s.key) as [string, ...string[]];

export const PromptSettingsSchema = z.object({
  /** Prompt length is a character limit (confirmed). Defaults are placeholders until open question N11 is answered. */
  lengthChars: z
    .object({
      min: z.number().int().positive(),
      target: z.number().int().positive(),
      max: z.number().int().positive(),
    })
    .refine((v) => v.min <= v.target && v.target <= v.max, "min <= target <= max"),
  format: z.enum(["sections", "plain", "markdown", "json"]),
  sections: z.array(
    z.object({
      key: z.enum(sectionKeys),
      enabled: z.boolean(),
      detail: z.enum(["minimal", "normal", "exhaustive"]),
    }),
  ),
  tone: z.string(),
  cinematicStyle: z.string(),
  customInstructions: z.string(),
});
export type PromptSettings = z.infer<typeof PromptSettingsSchema>;

export const SeriesRuleSchema = z.object({
  id: z.string(),
  text: z.string().min(1).max(500),
  enabled: z.boolean(),
  /** Protected rules ask for an explicit confirmation before they can be disabled. */
  protected: z.boolean(),
  order: z.number().int(),
});
export type SeriesRule = z.infer<typeof SeriesRuleSchema>;

export const SeriesDefaultsSchema = z.object({
  totalSeconds: z.number().int().positive(),
  clipSeconds: z.number().int().positive(),
  clipCount: z.number().int().positive(),
  aspectRatio: z.string(),
  platformId: z.string(),
  dialogue: z.enum(["none", "allowed"]),
  voiceover: z.enum(["none", "allowed"]),
  audio: z.enum(["none", "sfx", "sfx-and-music"]),
});
export type SeriesDefaults = z.infer<typeof SeriesDefaultsSchema>;

export const SeriesSchema = z.object({
  _id: z.string(),
  slug: z.string(),
  name: z.string().min(1).max(80),
  description: z.string(),
  mainCharacterId: z.string().nullable(),
  rules: z.array(SeriesRuleSchema),
  defaultSetting: z.string(),
  visualStyle: z.string(),
  videoRules: z.array(z.string()),
  negativeInstructions: z.array(z.string()),
  storytellingPreferences: z.string(),
  defaults: SeriesDefaultsSchema,
  promptSettings: PromptSettingsSchema,
  customInstructions: z.string(),
  archived: z.boolean(),
  ownerId: z.string().nullable(),
  schemaVersion: z.literal(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Series = z.infer<typeof SeriesSchema>;

export const CharacterSchema = z.object({
  _id: z.string(),
  seriesId: z.string(),
  name: z.string().min(1).max(80),
  description: z.string(),
  /** Written identity description. The reference photo is never sent to Gemini, so this text carries identity. */
  identityInstructions: z.string(),
  hairstyle: z.string(),
  clothingPreferences: z.string(),
  physicalAppearance: z.string(),
  defaultRole: z.string(),
  restrictions: z.array(z.string()),
  referenceImageId: z.string().nullable(),
  profileVersion: z.number().int(),
  ownerId: z.string().nullable(),
  schemaVersion: z.literal(1),
  createdAt: z.date(),
  updatedAt: z.date(),
});
export type Character = z.infer<typeof CharacterSchema>;

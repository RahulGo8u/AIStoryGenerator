import assert from "node:assert/strict";
import { test } from "node:test";
import { PROMPT_SECTIONS } from "./prompt-sections";
import { PromptSettingsSchema, SeriesDefaultsSchema } from "./schemas";
import { desiSocietySeed, rahulSeed } from "./seed-data";

const now = new Date("2026-12-04T00:00:00Z");

test("Desi Society defaults match the confirmed brief", () => {
  const series = desiSocietySeed(now);
  assert.equal(series.defaults.totalSeconds, 30);
  assert.equal(series.defaults.clipSeconds, 10);
  assert.equal(series.defaults.clipCount, 3);
  assert.equal(series.defaults.aspectRatio, "9:16");
  assert.equal(series.defaults.platformId, "google-gemini");
  assert.equal(series.defaults.dialogue, "none");
  assert.equal(series.defaults.voiceover, "none");
  assert.equal(SeriesDefaultsSchema.safeParse(series.defaults).success, true);
});

test("the minors rule exists, is on, and is protected", () => {
  const rule = desiSocietySeed(now).rules.find((r) => /minors/i.test(r.text));
  assert.ok(rule, "minors rule missing");
  assert.equal(rule.enabled, true);
  assert.equal(rule.protected, true);
});

test("rule ids are unique and ordered", () => {
  const rules = desiSocietySeed(now).rules;
  assert.equal(new Set(rules.map((r) => r.id)).size, rules.length);
  assert.deepEqual(
    rules.map((r) => r.order),
    rules.map((_, i) => i),
  );
});

test("default prompt settings are valid and include all 15 sections", () => {
  const settings = desiSocietySeed(now).promptSettings;
  assert.equal(PromptSettingsSchema.safeParse(settings).success, true);
  assert.equal(settings.sections.length, 15);
  assert.equal(settings.sections.length, PROMPT_SECTIONS.length);
  assert.ok(settings.sections.every((s) => s.enabled));
});

test("prompt length limits must be ordered min <= target <= max", () => {
  const settings = desiSocietySeed(now).promptSettings;
  const bad = { ...settings, lengthChars: { min: 3000, target: 2000, max: 1000 } };
  assert.equal(PromptSettingsSchema.safeParse(bad).success, false);
});

test("the default negative instructions forbid dialogue, voiceover and text", () => {
  const text = desiSocietySeed(now).negativeInstructions.join(" ").toLowerCase();
  for (const word of ["dialogue", "voiceover", "lip", "subtitles", "logos"]) assert.ok(text.includes(word), word);
});

test("Rahul starts with an empty identity description and no photo", () => {
  const rahul = rahulSeed(now);
  assert.equal(rahul.identityInstructions, "");
  assert.equal(rahul.referenceImageId, null);
  assert.equal(rahul.name, "Rahul");
});

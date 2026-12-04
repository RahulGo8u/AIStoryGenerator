// Repository layer: the only place feature code reads or writes series and characters.
// Keeping this behind functions means a different database or host does not touch the features.
import { randomUUID } from "node:crypto";
import { DESI_SOCIETY_SLUG } from "@/lib/config";
import { CharacterSchema, SeriesSchema, type Character, type Series } from "@/lib/schemas";
import { desiSocietySeed, rahulSeed } from "@/lib/seed-data";
import { COLLECTIONS, collection } from "./db";

const seriesCollection = () => collection<Series>(COLLECTIONS.series);
const charactersCollection = () => collection<Character>(COLLECTIONS.characters);

export async function ensureIndexes(): Promise<void> {
  const [series, characters] = await Promise.all([seriesCollection(), charactersCollection()]);
  await Promise.all([
    series.createIndex({ slug: 1 }, { unique: true }),
    characters.createIndex({ seriesId: 1, name: 1 }, { unique: true }),
  ]);
}

function isDuplicateKey(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { code?: number }).code === 11000;
}

/**
 * Create Desi Society and Rahul if they do not exist (FR-001, FR-008).
 * Safe to run any number of times: existing documents are never modified, so edits are kept.
 */
export async function seedDefaults(): Promise<{ seriesCreated: boolean; characterCreated: boolean }> {
  await ensureIndexes();
  const [seriesCol, charactersCol] = await Promise.all([seriesCollection(), charactersCollection()]);
  const now = new Date();

  const seriesSeed = desiSocietySeed(now);
  let seriesCreated = false;
  try {
    const result = await seriesCol.updateOne(
      { slug: DESI_SOCIETY_SLUG },
      { $setOnInsert: { _id: randomUUID(), ...seriesSeed, mainCharacterId: null } },
      { upsert: true },
    );
    seriesCreated = result.upsertedCount > 0;
  } catch (error) {
    if (!isDuplicateKey(error)) throw error; // another request created it first
  }
  const series = await seriesCol.findOne({ slug: DESI_SOCIETY_SLUG });
  if (!series) throw new Error("Desi Society series could not be created.");

  let characterCreated = false;
  try {
    const result = await charactersCol.updateOne(
      { seriesId: series._id, name: "Rahul" },
      { $setOnInsert: { _id: randomUUID(), seriesId: series._id, ...rahulSeed(now) } },
      { upsert: true },
    );
    characterCreated = result.upsertedCount > 0;
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
  }
  const rahul = await charactersCol.findOne({ seriesId: series._id, name: "Rahul" });
  if (!rahul) throw new Error("Rahul could not be created.");

  // Link the main character only if none is set, so a user's choice is never overwritten.
  await seriesCol.updateOne({ _id: series._id, mainCharacterId: null }, { $set: { mainCharacterId: rahul._id } });

  return { seriesCreated, characterCreated };
}

// Run the seed at most once per server process, and share the result between concurrent callers.
const globalSeed = globalThis as unknown as { __dssSeed?: Promise<unknown> };
export function ensureSeeded(): Promise<unknown> {
  globalSeed.__dssSeed ??= seedDefaults().catch((error) => {
    globalSeed.__dssSeed = undefined; // retry on the next request
    throw error;
  });
  return globalSeed.__dssSeed;
}

export async function listSeries(): Promise<Series[]> {
  const docs = await (await seriesCollection()).find({ archived: false }).sort({ createdAt: 1 }).toArray();
  return docs.map((doc) => SeriesSchema.parse(doc));
}

export async function getCharacter(id: string): Promise<Character | null> {
  const doc = await (await charactersCollection()).findOne({ _id: id });
  return doc ? CharacterSchema.parse(doc) : null;
}

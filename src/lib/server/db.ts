// Server-only MongoDB access. Feature code uses the repositories, not this file directly.
import { MongoClient, type Collection, type Db, type Document } from "mongodb";
import { requireEnv } from "./env";

type Cache = { client?: Promise<MongoClient> };
// Reuse one client across hot reloads in development.
const globalCache = globalThis as unknown as { __dssMongo?: Cache };
const cache: Cache = (globalCache.__dssMongo ??= {});

function getClient(): Promise<MongoClient> {
  if (!cache.client) {
    const client = new MongoClient(requireEnv("MONGODB_URI"), {
      serverSelectionTimeoutMS: 8_000,
      appName: "desi-shorts-studio",
    });
    cache.client = client.connect().catch((error) => {
      cache.client = undefined; // allow a retry on the next request
      throw error;
    });
  }
  return cache.client;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(requireEnv("MONGODB_DATABASE"));
}

export async function collection<T extends Document>(name: string): Promise<Collection<T>> {
  return (await getDb()).collection<T>(name);
}

export const COLLECTIONS = {
  series: "series",
  characters: "characters",
  referenceImages: "referenceImages",
  episodes: "episodes",
} as const;

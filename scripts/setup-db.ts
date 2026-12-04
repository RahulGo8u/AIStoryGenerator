// Creates indexes and seeds Desi Society and Rahul. Safe to run repeatedly: nothing existing is overwritten.
// Usage: npm run db:setup
import { getDb } from "../src/lib/server/db";
import { seedDefaults } from "../src/lib/server/repositories";

async function main() {
  const result = await seedDefaults();
  const db = await getDb();
  console.log(`Database: ${db.databaseName}`);
  console.log(`Series created: ${result.seriesCreated}, character created: ${result.characterCreated}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("db:setup failed:", error instanceof Error ? error.message.replace(/mongodb(\+srv)?:\/\/\S+/g, "<mongodb-uri>") : error);
    process.exit(1);
  });

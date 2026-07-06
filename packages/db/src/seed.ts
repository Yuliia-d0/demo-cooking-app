import { createDb } from './client';
import { requireDatabaseUrl } from './env';
import { skladRecipes } from './schema';

async function main() {
  const db = createDb(requireDatabaseUrl());
  // Real SKLAD recipe seed is populated in a later step.
  const count = await db.$count(skladRecipes);
  console.log(`sklad_recipes rows: ${count}`);
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

import { drizzle } from 'drizzle-orm/postgres-js';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import postgres from 'postgres';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { requireDatabaseUrl } from './env';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const url = requireDatabaseUrl();
  const migrationClient = postgres(url, { max: 1 });
  const db = drizzle(migrationClient);
  const migrationsFolder = resolve(__dirname, '../drizzle');

  console.log('Running migrations from', migrationsFolder);
  await migrate(db, { migrationsFolder });
  console.log('Migrations complete.');
  await migrationClient.end();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});

/**
 * Applies SQL migrations from ./drizzle to the configured database
 * (Neon when DATABASE_URL is set, otherwise local PGlite).
 *
 *   bun run db:migrate
 */

import type { NeonDatabase } from 'drizzle-orm/neon-serverless';
import { migrate as migrateNeon } from 'drizzle-orm/neon-serverless/migrator';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import { migrate as migratePglite } from 'drizzle-orm/pglite/migrator';
import { closeDb, db, usingPglite } from './index';

const migrationsFolder = './drizzle';

export async function runMigrations() {
   if (usingPglite) {
      await migratePglite(db as unknown as PgliteDatabase, { migrationsFolder });
   } else {
      await migrateNeon(db as unknown as NeonDatabase, { migrationsFolder });
   }
}

if (import.meta.main) {
   runMigrations()
      .finally(closeDb)
      .then(() => {
         console.log('✅ Migrations applied');
         process.exit(0);
      })
      .catch((err: unknown) => {
         console.error('❌ Migration failed', err);
         process.exit(1);
      });
}

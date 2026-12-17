import { createDb, migrateDb } from '@identizen/db';
import { resetTestDatabase } from '../../../db/test/reset';

const url = process.env.DATABASE_URL ?? 'postgres://identizen:identizen@localhost:5433/identizen';
const handle = createDb(url, { max: 1 });
try {
  await resetTestDatabase(handle);
  await migrateDb(handle.db);
  console.info('test database reset and migrated');
} finally {
  await handle.close();
}

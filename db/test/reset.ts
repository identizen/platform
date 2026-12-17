import type { DbHandle } from '../src/client';

/** An empty schema that marks a database as one these tests may wipe. */
export const TEST_MARKER_SCHEMA = 'identizen_test_db';

/**
 * Empty a test database: drops `public` and `drizzle`, then recreates `public`.
 *
 * Port 5433 may belong to another project on a developer's machine, so this refuses any database
 * that holds tables unless an earlier run marked it. An empty database is marked on first use.
 */
export async function resetTestDatabase({ sql }: Pick<DbHandle, 'sql'>): Promise<void> {
  const [found] = await sql<{ name: string; tables: number; marked: boolean }[]>`
    select current_database() as name,
      (select count(*)::int from information_schema.tables
        where table_schema not in ('pg_catalog', 'information_schema')) as tables,
      exists (select 1 from pg_namespace where nspname = ${TEST_MARKER_SCHEMA}) as marked`;
  if (!found || (found.tables > 0 && !found.marked)) {
    throw new Error(
      `Refusing to wipe database "${found?.name ?? 'unknown'}": it has ${found?.tables ?? 'unknown'} tables and is not ` +
        `marked as an Identizen test database. Point DATABASE_URL at an empty database, or run ` +
        `"create schema ${TEST_MARKER_SCHEMA}" in this one if it is safe to wipe.`,
    );
  }
  await sql`create schema if not exists ${sql(TEST_MARKER_SCHEMA)}`;
  await sql`drop schema if exists public cascade`;
  await sql`drop schema if exists drizzle cascade`;
  await sql`create schema public`;
}

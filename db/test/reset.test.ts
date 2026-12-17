import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createDb, type DbHandle } from '../src/client';
import { resetTestDatabase, TEST_MARKER_SCHEMA } from './reset';
import { TEST_DATABASE_URL } from './setup';

describe('resetTestDatabase', () => {
  let handle: DbHandle;

  beforeAll(async () => {
    handle = createDb(TEST_DATABASE_URL, { max: 1 });
    await resetTestDatabase(handle);
  });
  afterAll(async () => {
    await handle.sql`create schema if not exists ${handle.sql(TEST_MARKER_SCHEMA)}`;
    await handle.close();
  });

  it('refuses a database with tables that no test run marked, and leaves them alone', async () => {
    const { sql } = handle;
    await sql`drop schema ${sql(TEST_MARKER_SCHEMA)}`;
    await sql`create table another_project (id int)`;
    await expect(resetTestDatabase(handle)).rejects.toThrow(/Refusing to wipe database/);
    const [row] = await sql<{ t: string | null }[]>`
      select to_regclass('public.another_project')::text as t`;
    expect(row?.t).toBe('another_project');
  });

  it('wipes the same database once it is marked', async () => {
    const { sql } = handle;
    await sql`create schema ${sql(TEST_MARKER_SCHEMA)}`;
    await resetTestDatabase(handle);
    const [row] = await sql<{ t: string | null }[]>`
      select to_regclass('public.another_project')::text as t`;
    expect(row?.t).toBeNull();
  });
});

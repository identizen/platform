/**
 * Runs in Node before the Workers pool starts: reset and migrate the test database.
 * Executed in a child process so the Workers export conditions of the vitest config do not
 * leak into the Node-side `postgres` driver resolution. `env` is imported because Vite replaces a
 * literal `process.env` in this file with `{}`, which sent every reset to the default database.
 */
import { execFileSync } from 'node:child_process';
import { env } from 'node:process';
import { fileURLToPath } from 'node:url';

export default function setup(): void {
  const script = fileURLToPath(new URL('./reset-db.ts', import.meta.url));
  execFileSync(process.execPath, ['--import', 'tsx', script], {
    stdio: 'inherit',
    env: {
      ...env,
      DATABASE_URL: env.DATABASE_URL ?? 'postgres://identizen:identizen@localhost:5433/identizen',
    },
  });
}

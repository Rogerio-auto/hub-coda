import 'dotenv/config';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { migrate } from 'drizzle-orm/postgres-js/migrator';
import { createDbClientDirect } from './client.ts';

export function resolveMigrationDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const url = env.DATABASE_URL_DIRECT ?? env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required');

  return url;
}

export function resolvePolicyFiles(entries: readonly string[]): string[] {
  return [...entries].filter((entry) => entry.endsWith('.sql')).sort();
}

type MigrationClient = ReturnType<typeof createDbClientDirect>;

interface RunMigrationsOptions {
  env?: NodeJS.ProcessEnv;
  createClient?: (url: string) => MigrationClient;
  readDir?: (folder: string) => string[];
  readFile?: (filePath: string, encoding: BufferEncoding) => string;
  logger?: Pick<typeof console, 'info'>;
  here?: string;
}

/**
 * Applies drizzle migrations, then applies all SQL files in `./policies/`
 * (RLS policies, triggers, extensions).
 *
 * Idempotent: every policy file must use `create policy if not exists` /
 * `drop policy if exists` patterns so re-runs are safe.
 */
export async function runMigrations({
  env = process.env,
  createClient = createDbClientDirect,
  readDir = readdirSync,
  readFile = readFileSync,
  logger = console,
  here = fileURLToPath(new URL('.', import.meta.url)),
}: RunMigrationsOptions = {}): Promise<void> {
  const url = resolveMigrationDatabaseUrl(env);
  const client = createClient(url);

  const migrationsFolder = join(here, '..', 'migrations');
  const policiesFolder = join(here, '..', 'policies');

  logger.info('[migrate] applying drizzle migrations…');
  await migrate(client.db, { migrationsFolder });
  logger.info('[migrate] drizzle migrations done.');

  let policyFiles: string[] = [];
  try {
    policyFiles = resolvePolicyFiles(readDir(policiesFolder));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code !== 'ENOENT') throw e;
  }

  for (const file of policyFiles) {
    const sql = readFile(join(policiesFolder, file), 'utf8');
    if (!sql.trim()) continue;
    logger.info(`[migrate] applying policy file: ${file}`);
    await client.raw.unsafe(sql);
  }

  await client.close();
  logger.info('[migrate] done.');
}

function isDirectExecution(): boolean {
  const entrypoint = process.argv[1];
  if (!entrypoint) return false;

  return import.meta.url === pathToFileURL(entrypoint).href;
}

if (isDirectExecution()) {
  runMigrations().catch((err) => {
    console.error('[migrate] failed:', err);
    process.exit(1);
  });
}

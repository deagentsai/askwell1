/**
 * pglite test helper (project.md §4). Runs the real migrations on an in-memory
 * Postgres, with stubs for what Supabase provides: the anon / authenticated /
 * service_role roles, their default grants, and auth.jwt().
 * Tests only. Never import this from app code.
 */
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite, type Results } from "@electric-sql/pglite";
import { vector } from "@electric-sql/pglite-pgvector";

export const MIGRATIONS_DIR = fileURLToPath(
  new URL("../../supabase/migrations", import.meta.url),
);

export type ApiRole = "anon" | "authenticated" | "service_role";

export type Caller = {
  role: ApiRole;
  /** Clerk user id, put in the JWT `sub` claim. Leave out for anon / service_role. */
  userId?: string;
};

/** What Supabase sets up before any migration runs. */
const SUPABASE_STUBS = `
  create role anon nologin noinherit;
  create role authenticated nologin noinherit;
  create role service_role nologin noinherit bypassrls;

  create schema extensions;
  create schema auth;

  create function auth.jwt() returns jsonb language sql stable as $$
    select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
  $$;

  grant usage on schema public, extensions, auth to anon, authenticated, service_role;
  grant execute on function auth.jwt() to anon, authenticated, service_role;

  -- Supabase's default privileges: new objects in public are open to the API
  -- roles. Migrations must revoke what they do not want to expose.
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

export type TestDb = {
  /** The raw pglite instance. Runs as the superuser (like the migration role). */
  pg: PGlite;
  /** Run SQL as the superuser: set up fixtures and check results. */
  admin<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<Results<T>>;
  /**
   * Run one statement as an API role and Clerk user, in its own transaction.
   * A permission error rejects (and rolls back).
   */
  as<T = Record<string, unknown>>(
    caller: Caller,
    sql: string,
    params?: unknown[],
  ): Promise<Results<T>>;
  /** Empty every public table (superuser). */
  truncateAll(): Promise<void>;
  close(): Promise<void>;
};

export function migrationFiles(dir: string = MIGRATIONS_DIR): string[] {
  return readdirSync(dir)
    .filter((f) => /^\d{14}_.+\.sql$/.test(f))
    .sort();
}

export async function createTestDb(migrationsDir: string = MIGRATIONS_DIR): Promise<TestDb> {
  const pg = new PGlite({ extensions: { vector } });
  await pg.waitReady;
  await pg.exec(SUPABASE_STUBS);
  for (const file of migrationFiles(migrationsDir)) {
    await pg.exec(readFileSync(`${migrationsDir}/${file}`, "utf8"));
  }

  return {
    pg,
    admin: (sql, params) => pg.query(sql, params),
    as: <T>(caller: Caller, sql: string, params?: unknown[]) =>
      pg.transaction(async (tx) => {
        // Role names come from the closed ApiRole union, never from user input.
        await tx.exec(`set local role ${caller.role}`);
        const claims = JSON.stringify(
          caller.userId ? { sub: caller.userId, role: caller.role } : { role: caller.role },
        );
        await tx.query("select set_config('request.jwt.claims', $1, true)", [claims]);
        return tx.query<T>(sql, params);
      }),
    truncateAll: async () => {
      await pg.exec(
        "truncate public.messages, public.conversations, public.knowledge_chunks, " +
          "public.knowledge_sources, public.widget_configs, public.projects, public.accounts cascade",
      );
    },
    close: () => pg.close(),
  };
}

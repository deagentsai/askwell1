import { readFileSync } from "node:fs";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDb } from "./supabase-pglite";

let db: TestDb;
beforeAll(async () => {
  db = await createTestDb();
}, 60_000);
afterAll(async () => {
  await db.close();
});

/** Column names per table, read from the `Row` block of types.ts. */
function typesColumns(): Record<string, string[]> {
  const src = readFileSync(new URL("./types.ts", import.meta.url), "utf8");
  const out: Record<string, string[]> = {};
  const re = /^ {6}(\w+): \{\n {8}Row: \{\n([\s\S]*?)\n {8}\}/gm;
  for (const m of src.matchAll(re)) {
    out[m[1]!] = [...m[2]!.matchAll(/^ {10}(\w+):/gm)].map((c) => c[1]!);
  }
  return out;
}

describe("types.ts matches the schema", () => {
  it("has the same tables and columns as the migration", async () => {
    const { rows } = await db.admin<{ table_name: string; column_name: string }>(
      `select table_name, column_name from information_schema.columns
       where table_schema = 'public' order by table_name, ordinal_position`,
    );
    const actual: Record<string, string[]> = {};
    for (const r of rows) (actual[r.table_name] ??= []).push(r.column_name);

    const fromTypes = typesColumns();
    expect(Object.keys(fromTypes).sort()).toEqual(Object.keys(actual).sort());
    for (const [table, cols] of Object.entries(actual)) {
      expect([...(fromTypes[table] ?? [])].sort()).toEqual([...cols].sort());
    }
  });
});

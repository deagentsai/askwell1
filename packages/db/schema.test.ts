import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createTestDb, migrationFiles, type TestDb } from "./supabase-pglite";

let db: TestDb;

const A = { role: "authenticated", userId: "user_A" } as const;
const B = { role: "authenticated", userId: "user_B" } as const;
const anon = { role: "anon" } as const;
const service = { role: "service_role" } as const;

const TABLES = [
  "accounts",
  "projects",
  "widget_configs",
  "knowledge_sources",
  "knowledge_chunks",
  "conversations",
  "messages",
];

const embedding = `[${Array.from({ length: 1536 }, () => 0.01).join(",")}]`;

/** Two owners, each with a project, a conversation and a message. */
async function seed() {
  await db.pg.exec(`
    insert into accounts (clerk_user_id, plan) values ('user_A', 'free'), ('user_B', 'pro');
    insert into projects (id, owner_id, name, public_key) values
      ('00000000-0000-0000-0000-00000000000a', 'user_A', 'Project A', 'pk_a'),
      ('00000000-0000-0000-0000-00000000000b', 'user_B', 'Project B', 'pk_b');
    insert into widget_configs (project_id) values
      ('00000000-0000-0000-0000-00000000000a'), ('00000000-0000-0000-0000-00000000000b');
    insert into knowledge_sources (id, project_id, title, type, status) values
      ('00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000a', 'Src A', 'text', 'ready'),
      ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000000b', 'Src B', 'text', 'ready');
    insert into conversations (id, project_id, visitor_id) values
      ('00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-00000000000a', 'v1'),
      ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000000b', 'v2');
    insert into messages (conversation_id, role, body) values
      ('00000000-0000-0000-0000-0000000000a2', 'visitor', 'hello A'),
      ('00000000-0000-0000-0000-0000000000b2', 'visitor', 'hello B');
  `);
  await db.admin(
    `insert into knowledge_chunks (project_id, source_id, content, embedding) values
      ('00000000-0000-0000-0000-00000000000a', '00000000-0000-0000-0000-0000000000a1', 'chunk A', $1),
      ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-0000000000b1', 'chunk B', $1)`,
    [embedding],
  );
}

beforeAll(async () => {
  db = await createTestDb();
}, 60_000);

afterAll(async () => {
  await db.close();
});

beforeEach(async () => {
  await db.truncateAll();
  await seed();
});

describe("migration", () => {
  it("has a timestamped file", () => {
    expect(migrationFiles().length).toBeGreaterThan(0);
  });

  it("creates the 7 tables with RLS on", async () => {
    const { rows } = await db.admin<{ relname: string; relrowsecurity: boolean }>(
      `select relname, relrowsecurity from pg_class
       where relnamespace = 'public'::regnamespace and relkind = 'r' order by relname`,
    );
    expect(rows.map((r) => r.relname).sort()).toEqual([...TABLES].sort());
    expect(rows.every((r) => r.relrowsecurity)).toBe(true);
  });

  it("has pgvector and an HNSW index on knowledge_chunks.embedding", async () => {
    const ext = await db.admin(`select 1 from pg_extension where extname = 'vector'`);
    expect(ext.rows).toHaveLength(1);
    const idx = await db.admin<{ indexdef: string }>(
      `select indexdef from pg_indexes where tablename = 'knowledge_chunks'`,
    );
    expect(idx.rows.some((r) => /USING hnsw \(embedding/.test(r.indexdef))).toBe(true);
  });

  it("keeps public_key unique", async () => {
    await expect(
      db.admin(
        `insert into projects (owner_id, name, public_key) values ('user_A', 'Dup', 'pk_a')`,
      ),
    ).rejects.toThrow(/unique|duplicate/i);
  });

  it("sets search_path = '' on the SECURITY DEFINER helpers", async () => {
    const { rows } = await db.admin<{ proname: string; prosecdef: boolean; proconfig: string[] }>(
      `select proname, prosecdef, proconfig from pg_proc
       where pronamespace = 'public'::regnamespace order by proname`,
    );
    expect(rows.map((r) => r.proname)).toEqual(["owned_conversation_ids", "owned_project_ids"]);
    for (const r of rows) {
      expect(r.prosecdef).toBe(true);
      expect(r.proconfig).toContain('search_path=""');
    }
  });
});

describe("tenant isolation (authenticated)", () => {
  it("owner A sees only A's projects", async () => {
    const { rows } = await db.as<{ name: string }>(A, "select name from projects");
    expect(rows).toEqual([{ name: "Project A" }]);
  });

  it("owner A cannot read B's project even by id", async () => {
    const { rows } = await db.as(
      A,
      "select * from projects where id = '00000000-0000-0000-0000-00000000000b'",
    );
    expect(rows).toHaveLength(0);
  });

  it("owner A sees only A's configs, sources, conversations and messages", async () => {
    const configs = await db.as(A, "select * from widget_configs");
    const sources = await db.as<{ title: string }>(A, "select title from knowledge_sources");
    const convs = await db.as<{ visitor_id: string }>(A, "select visitor_id from conversations");
    const msgs = await db.as<{ body: string }>(A, "select body from messages");
    expect(configs.rows).toHaveLength(1);
    expect(sources.rows).toEqual([{ title: "Src A" }]);
    expect(convs.rows).toEqual([{ visitor_id: "v1" }]);
    expect(msgs.rows).toEqual([{ body: "hello A" }]);
  });

  it("owner B sees only B's rows", async () => {
    const msgs = await db.as<{ body: string }>(B, "select body from messages");
    expect(msgs.rows).toEqual([{ body: "hello B" }]);
  });

  it("an authenticated user with no projects sees nothing", async () => {
    const c = { role: "authenticated", userId: "user_C" } as const;
    expect((await db.as(c, "select * from projects")).rows).toHaveLength(0);
    expect((await db.as(c, "select * from messages")).rows).toHaveLength(0);
  });

  it("authenticated without a sub claim sees nothing", async () => {
    const { rows } = await db.as({ role: "authenticated" }, "select * from projects");
    expect(rows).toHaveLength(0);
  });

  it("the helpers return only the caller's ids", async () => {
    const p = await db.as(A, "select * from owned_project_ids()");
    const c = await db.as(A, "select * from owned_conversation_ids()");
    expect(p.rows).toHaveLength(1);
    expect(c.rows).toHaveLength(1);
  });

  it("cannot read accounts or knowledge_chunks at all", async () => {
    await expect(db.as(A, "select * from accounts")).rejects.toThrow(/permission denied/);
    await expect(db.as(A, "select * from knowledge_chunks")).rejects.toThrow(/permission denied/);
  });
});

describe("authenticated writes", () => {
  it("can rename its own project", async () => {
    await db.as(A, "update projects set name = 'Renamed' where id = '00000000-0000-0000-0000-00000000000a'");
    const { rows } = await db.admin<{ name: string }>("select name from projects where public_key = 'pk_a'");
    expect(rows[0]?.name).toBe("Renamed");
  });

  it("cannot rename another owner's project (0 rows, B unchanged)", async () => {
    const r = await db.as(A, "update projects set name = 'Hacked' where id = '00000000-0000-0000-0000-00000000000b'");
    expect(r.affectedRows).toBe(0);
    const { rows } = await db.admin<{ name: string }>("select name from projects where public_key = 'pk_b'");
    expect(rows[0]?.name).toBe("Project B");
  });

  it("cannot update any column other than name", async () => {
    for (const set of [
      "owner_id = 'user_B'",
      "public_key = 'pk_x'",
      "messages_used = 0",
      "period_start = now()",
    ]) {
      await expect(db.as(A, `update projects set ${set}`)).rejects.toThrow(/permission denied/);
    }
  });

  it("cannot insert into any table", async () => {
    await expect(
      db.as(A, "insert into projects (owner_id, name, public_key) values ('user_A', 'x', 'pk_new')"),
    ).rejects.toThrow(/permission denied/);
    await expect(db.as(A, "insert into accounts (clerk_user_id) values ('user_A2')")).rejects.toThrow(
      /permission denied/,
    );
    await expect(
      db.as(A, "insert into messages (conversation_id, role, body) values ('00000000-0000-0000-0000-0000000000a2', 'bot', 'x')"),
    ).rejects.toThrow(/permission denied/);
  });

  it("cannot update or delete other tables", async () => {
    await expect(db.as(A, "update widget_configs set label = 'x'")).rejects.toThrow(/permission denied/);
    await expect(db.as(A, "delete from messages")).rejects.toThrow(/permission denied/);
    await expect(db.as(A, "delete from conversations")).rejects.toThrow(/permission denied/);
  });

  it("can delete its own project but not B's", async () => {
    const other = await db.as(A, "delete from projects where public_key = 'pk_b'");
    expect(other.affectedRows).toBe(0);
    await db.as(A, "delete from projects where public_key = 'pk_a'");
    const { rows } = await db.admin("select 1 from projects");
    expect(rows).toHaveLength(1);
  });

  it("cannot truncate", async () => {
    await expect(db.as(A, "truncate projects")).rejects.toThrow(/permission denied/);
  });
});

describe("anon", () => {
  it.each(TABLES)("reads nothing from %s", async (t) => {
    await expect(db.as(anon, `select * from ${t}`)).rejects.toThrow(/permission denied/);
  });

  it("cannot write or truncate", async () => {
    await expect(
      db.as(anon, "insert into accounts (clerk_user_id) values ('x')"),
    ).rejects.toThrow(/permission denied/);
    await expect(db.as(anon, "truncate projects")).rejects.toThrow(/permission denied/);
  });

  it("cannot execute the RLS helpers", async () => {
    await expect(db.as(anon, "select * from owned_project_ids()")).rejects.toThrow(/permission denied/);
    await expect(db.as(anon, "select * from owned_conversation_ids()")).rejects.toThrow(/permission denied/);
  });
});

describe("service_role", () => {
  it.each(TABLES)("can read %s", async (t) => {
    const { rows } = await db.as(service, `select * from ${t}`);
    expect(rows.length).toBeGreaterThan(0);
  });

  it("can insert, update and delete", async () => {
    await db.as(service, "insert into accounts (clerk_user_id) values ('user_new')");
    await db.as(
      service,
      "insert into projects (owner_id, name, public_key, messages_used) values ('user_new', 'N', 'pk_n', 5)",
    );
    await db.as(service, "update projects set messages_used = messages_used + 1 where public_key = 'pk_n'");
    const { rows } = await db.as<{ messages_used: number }>(
      service,
      "select messages_used from projects where public_key = 'pk_n'",
    );
    expect(rows[0]?.messages_used).toBe(6);
    await db.as(service, "delete from projects where public_key = 'pk_n'");
  });

  it("new accounts default to the free plan", async () => {
    await db.as(service, "insert into accounts (clerk_user_id) values ('user_free')");
    const { rows } = await db.admin<{ plan: string }>("select plan from accounts where clerk_user_id = 'user_free'");
    expect(rows[0]?.plan).toBe("free");
  });

  it("cannot truncate (revoked from every API role)", async () => {
    await expect(db.as(service, "truncate projects")).rejects.toThrow(/permission denied/);
  });
});

describe("constraints", () => {
  it("rejects bad plan, type, status and role values", async () => {
    await expect(db.admin("insert into accounts (clerk_user_id, plan) values ('x', 'gold')")).rejects.toThrow();
    await expect(
      db.admin(
        "insert into knowledge_sources (project_id, title, type) values ('00000000-0000-0000-0000-00000000000a', 't', 'docx')",
      ),
    ).rejects.toThrow();
    await expect(
      db.admin(
        "insert into knowledge_sources (project_id, title, type, status) values ('00000000-0000-0000-0000-00000000000a', 't', 'text', 'done')",
      ),
    ).rejects.toThrow();
    await expect(
      db.admin(
        "insert into messages (conversation_id, role, body) values ('00000000-0000-0000-0000-0000000000a2', 'system', 'x')",
      ),
    ).rejects.toThrow();
  });

  it("rejects a project whose owner has no account", async () => {
    await expect(
      db.admin("insert into projects (owner_id, name, public_key) values ('nobody', 'x', 'pk_z')"),
    ).rejects.toThrow(/foreign key/i);
  });
});

describe("cascades", () => {
  const count = async (t: string) =>
    Number((await db.admin<{ n: string }>(`select count(*)::text as n from ${t}`)).rows[0]?.n);

  it("deleting a project removes its config, sources, chunks, conversations and messages", async () => {
    await db.admin("delete from projects where public_key = 'pk_a'");
    expect(await count("widget_configs")).toBe(1);
    expect(await count("knowledge_sources")).toBe(1);
    expect(await count("knowledge_chunks")).toBe(1);
    expect(await count("conversations")).toBe(1);
    expect(await count("messages")).toBe(1);
    expect((await db.admin("select 1 from knowledge_chunks where content = 'chunk A'")).rows).toHaveLength(0);
  });

  it("deleting a source removes its chunks only", async () => {
    await db.admin("delete from knowledge_sources where title = 'Src A'");
    expect(await count("knowledge_chunks")).toBe(1);
    expect(await count("projects")).toBe(2);
  });

  it("deleting a conversation removes its messages", async () => {
    await db.admin("delete from conversations where visitor_id = 'v1'");
    expect(await count("messages")).toBe(1);
  });

  it("deleting an account removes its projects and everything below", async () => {
    await db.admin("delete from accounts where clerk_user_id = 'user_B'");
    expect(await count("projects")).toBe(1);
    expect(await count("messages")).toBe(1);
    expect(await count("knowledge_chunks")).toBe(1);
  });
});

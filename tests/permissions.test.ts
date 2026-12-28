import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, expect, test } from "vitest";

/** Runs the real migrations in an in-memory Postgres, with stand-ins for what Supabase provides. */

const ana = "aaaaaaaa-0000-4000-8000-000000000001";
const ben = "bbbbbbbb-0000-4000-8000-000000000002";
const early = "ffffffff-0000-4000-8000-000000000006";
const db = new PGlite();

const addUser = (id: string, metadata: object) =>
  db.query("insert into auth.users (id, raw_user_meta_data) values ($1, $2)", [id, metadata]);

/** Runs one query the way the API would for this visitor, then undoes it. */
async function as<Row>(user: string | null, sql: string) {
  let rows: Row[] = [];
  await db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    rows = (await tx.query<Row>(sql)).rows;
    await tx.rollback();
  });
  return rows;
}

beforeAll(async () => {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
  `);
  await addUser(early, {});
  for (const file of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await addUser(ana, { username: "Ana_Collects" });
  await addUser(ben, { username: "ben" });
});

test("signing up creates a profile, and each user sees only their own", async () => {
  const sql = "select username from public.profiles";
  expect(await as(ana, sql)).toEqual([{ username: "Ana_Collects" }]);
  expect(await as(ben, sql)).toEqual([{ username: "ben" }]);
  await expect(as(null, sql)).rejects.toThrow("permission denied");
});

test("users cannot write to profiles", async () => {
  await expect(as(ana, "update public.profiles set username = 'mine'")).rejects.toThrow("permission denied");
  await expect(as(ana, "delete from public.profiles")).rejects.toThrow("permission denied");
  await expect(as(ana, `insert into public.profiles (id, username) values ('${ben}', 'mine')`)).rejects.toThrow("permission denied");
});

test("usernames are unique whatever the capitals", async () => {
  expect(await as(null, "select public.username_available('ANA_collects') as free")).toEqual([{ free: false }]);
  expect(await as(null, "select public.username_available('carla') as free")).toEqual([{ free: true }]);
  await expect(addUser("cccccccc-0000-4000-8000-000000000003", { username: "BEN" })).rejects.toThrow("profiles_username_key");
});

test("malformed usernames are refused, and a missing one gets a placeholder", async () => {
  await expect(addUser("dddddddd-0000-4000-8000-000000000004", { username: "no spaces" })).rejects.toThrow("check constraint");
  const dashboardUser = "eeeeeeee-0000-4000-8000-000000000005";
  await addUser(dashboardUser, {});
  expect(await as(dashboardUser, "select username from public.profiles")).toEqual([{ username: "user_eeeeeeee0000" }]);
});

test("accounts older than the migration get a profile", async () => {
  expect(await as(early, "select username from public.profiles")).toEqual([{ username: "user_ffffffff0000" }]);
});

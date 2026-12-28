import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

/** Runs the real migrations in an in-memory Postgres, with stand-ins for what Supabase provides. */

export const ana = "aaaaaaaa-0000-4000-8000-000000000001";
export const ben = "bbbbbbbb-0000-4000-8000-000000000002";
export const early = "ffffffff-0000-4000-8000-000000000006";
export const db = new PGlite();

export const addUser = (id: string, metadata: object) =>
  db.query("insert into auth.users (id, raw_user_meta_data) values ($1, $2)", [id, metadata]);

/** Runs one query the way the API would for this visitor, then undoes it. */
export async function as<Row>(user: string | null, sql: string) {
  let rows: Row[] = [];
  await db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    rows = (await tx.query<Row>(sql)).rows;
    await tx.rollback();
  });
  return rows;
}

export async function setUp() {
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key, raw_user_meta_data jsonb);
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create schema storage;
    grant usage on schema storage to anon, authenticated;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text);
    alter table storage.objects enable row level security;
    grant all on storage.objects to anon, authenticated;
    create function storage.foldername(name text) returns text[] language sql immutable
      as $$ select (string_to_array(name, '/'))[1:cardinality(string_to_array(name, '/')) - 1] $$;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on functions to anon, authenticated;
  `);
  await addUser(early, {});
  for (const file of readdirSync("supabase/migrations").sort()) await db.exec(readFileSync(`supabase/migrations/${file}`, "utf8"));
  await addUser(ana, { username: "Ana_Collects" });
  await addUser(ben, { username: "ben" });
}

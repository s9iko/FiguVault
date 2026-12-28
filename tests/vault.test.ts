import { beforeAll, expect, test } from "vitest";
import { summarize, summarizePreorders } from "../src/lib/finance";
import { itemFromRow, type ItemRow } from "../src/lib/vault-rows";
import { ana, as, ben, db, setUp } from "./database";

const anaItem = "11111111-0000-4000-8000-000000000001";
const anaPreorder = "11111111-0000-4000-8000-000000000002";
const anaCategory = "22222222-0000-4000-8000-000000000001";

beforeAll(async () => {
  await setUp();
  await db.exec(`
    insert into public.categories (id, user_id, name, details) values ('${anaCategory}', '${ana}', 'Pens', '{Nib}');
    insert into public.items (id, user_id, status, name, own_category_id) values ('${anaItem}', '${ana}', 'owned', 'Safari', '${anaCategory}');
    insert into public.items (id, user_id, status, name, price_centavos, paid_centavos) values ('${anaPreorder}', '${ana}', 'preordered', 'Miku', 1000, 300);
    insert into public.valuations (item_id, user_id, amount_centavos, valued_on) values ('${anaItem}', '${ana}', 500, '2026-12-01');
  `);
});

test.each(["categories", "items", "valuations"])("%s are visible to their owner only", async (table) => {
  const sql = `select user_id from public.${table}`;
  expect((await as(ana, sql)).length).toBeGreaterThan(0);
  expect(await as(ben, sql)).toEqual([]);
  await expect(as(null, sql)).rejects.toThrow("permission denied");
});

test("nobody can change or delete another person's rows", async () => {
  for (const [table, change] of [["categories", "name = 'x'"], ["items", "name = 'x'"], ["valuations", "amount_centavos = 1"]]) {
    expect(await as(ben, `update public.${table} set ${change} returning id`)).toEqual([]);
    expect(await as(ben, `delete from public.${table} returning id`)).toEqual([]);
  }
  expect(await as(ben, `select public.record_payment('${anaPreorder}', 100) as id`)).toEqual([{ id: null }]);
  expect(await as(ben, `select public.mark_arrived('${anaPreorder}') as id`)).toEqual([{ id: null }]);
});

test("rows cannot be created for, given to, or attached to someone else", async () => {
  await expect(as(ben, `insert into public.items (user_id, status, name) values ('${ana}', 'owned', 'x')`)).rejects.toThrow("row-level security");
  await expect(as(ana, `update public.items set user_id = '${ben}', own_category_id = null`)).rejects.toThrow("row-level security");
  await expect(as(ben, `insert into public.valuations (item_id, amount_centavos, valued_on) values ('${anaItem}', 1, '2026-12-02')`)).rejects.toThrow("foreign key");
  await expect(as(ben, `insert into public.items (status, name, own_category_id) values ('owned', 'x', '${anaCategory}')`)).rejects.toThrow("foreign key");
});

test("a new row belongs to whoever adds it", async () => {
  expect(await as(ben, "insert into public.items (status, name) values ('owned', 'Coin') returning user_id, starter_category")).toEqual([{ user_id: ben, starter_category: "other" }]);
});

test("deleting a category moves its items to Other", async () => {
  await db.transaction(async (tx) => {
    await tx.query("delete from public.categories where id = $1", [anaCategory]);
    const { rows } = await tx.query("select user_id, starter_category, own_category_id from public.items where id = $1", [anaItem]);
    expect(rows).toEqual([{ user_id: ana, starter_category: "other", own_category_id: null }]);
    await tx.rollback();
  });
});

test("category names are unique per person, whatever the capitals", async () => {
  await expect(as(ana, "insert into public.categories (name) values ('PENS')")).rejects.toThrow("categories_name_key");
  expect(await as(ben, "insert into public.categories (name) values ('Pens') returning name")).toEqual([{ name: "Pens" }]);
});

test("payments add up but never pass the price", async () => {
  const pay = (amount: number) => as<{ id: string | null }>(ana, `select public.record_payment('${anaPreorder}', ${amount}) as id`);
  expect(await pay(700)).toEqual([{ id: anaPreorder }]);
  expect(await pay(701)).toEqual([{ id: null }]);
  expect(await pay(-1)).toEqual([{ id: null }]);
});

test("arriving makes a pre-order owned and fully paid, once", async () => {
  await db.transaction(async (tx) => {
    const arrive = async () => (await tx.query("select public.mark_arrived($1) as id", [anaPreorder])).rows;
    expect(await arrive()).toEqual([{ id: anaPreorder }]);
    expect((await tx.query("select status, paid_centavos from public.items where id = $1", [anaPreorder])).rows).toEqual([{ status: "owned", paid_centavos: 1000 }]);
    expect(await arrive()).toEqual([{ id: null }]);
    await tx.rollback();
  });
});

test("a pre-order goes from deposit to paid to arrived, and the totals follow", async () => {
  await db.transaction(async (tx) => {
    const totals = async () => {
      const { rows } = await tx.query<ItemRow>("select *, '[]'::json as valuations, '[]'::json as item_photos from public.items where id = $1", [anaPreorder]);
      const items = rows.map(itemFromRow);
      const { owned, totalCost, priced } = summarize(items);
      return { owned, totalCost, priced, ...summarizePreorders(items) };
    };
    const waiting = { owned: 0, totalCost: 0, priced: 0, count: 1, unpriced: 0 };
    expect(await totals()).toEqual({ ...waiting, paid: 300, owed: 700 });
    await tx.query("select public.record_payment($1, 200)", [anaPreorder]);
    expect(await totals()).toEqual({ ...waiting, paid: 500, owed: 500 });
    await tx.query("select public.record_payment($1, 500)", [anaPreorder]);
    expect(await totals()).toEqual({ ...waiting, paid: 1000, owed: 0 });
    await tx.query("select public.mark_arrived($1)", [anaPreorder]);
    expect(await totals()).toEqual({ owned: 1, totalCost: 1000, priced: 1, count: 0, unpriced: 0, paid: 0, owed: 0 });
    await tx.rollback();
  });
});

test("arriving without a price keeps what was paid", async () => {
  await db.transaction(async (tx) => {
    await tx.query("update public.items set price_centavos = null where id = $1", [anaPreorder]);
    await tx.query("select public.mark_arrived($1)", [anaPreorder]);
    expect((await tx.query("select paid_centavos from public.items where id = $1", [anaPreorder])).rows).toEqual([{ paid_centavos: 300 }]);
    await tx.rollback();
  });
});

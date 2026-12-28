import { beforeAll, expect, test } from "vitest";
import { ana, as, ben, db, setUp } from "./database";

const item = "11111111-0000-4000-8000-000000000001";
const otherItem = "11111111-0000-4000-8000-000000000002";
const photo = (n: number) => `33333333-0000-4000-8000-00000000000${n}`;
const list = (...ids: string[]) => `array[${ids.map((id) => `'${id}'`)}]::uuid[]`;

beforeAll(async () => {
  await setUp();
  await db.exec(`
    insert into public.items (id, user_id, status, name) values ('${item}', '${ana}', 'owned', 'Safari'), ('${otherItem}', '${ana}', 'owned', 'Miku');
    insert into public.item_photos (id, item_id, user_id, position)
      values ('${photo(1)}', '${item}', '${ana}', 0), ('${photo(2)}', '${item}', '${ana}', 1), ('${photo(3)}', '${otherItem}', '${ana}', 0);
    insert into storage.objects (bucket_id, name) values ('photos', '${ana}/${photo(1)}/full');
  `);
});

/** Sets an item's photos as Ana, reports what changed, then undoes it */
async function setPhotos(target: string, photos: string) {
  let result = { removed: [] as string[], now: [] as string[] };
  await db.transaction(async (tx) => {
    await tx.query("select set_config('test.uid', $1, true)", [ana]);
    await tx.exec("set local role authenticated");
    const { rows } = await tx.query<{ removed: string[] }>(`select public.set_photos('${target}', ${photos}) as removed`);
    const now = await tx.query<{ id: string }>(`select id from public.item_photos where item_id = '${target}' order by position`);
    result = { removed: rows[0].removed, now: now.rows.map(({ id }) => id) };
    await tx.rollback();
  });
  return result;
}

test("photos are visible to their owner only", async () => {
  const sql = "select id from public.item_photos";
  expect(await as(ana, sql)).toHaveLength(3);
  expect(await as(ben, sql)).toEqual([]);
  await expect(as(null, sql)).rejects.toThrow("permission denied");
  await expect(as(null, `select public.set_photos('${item}', '{}')`)).rejects.toThrow("permission denied");
});

test("nobody can change, remove or add photos on another person's item", async () => {
  expect(await as(ben, "update public.item_photos set position = 5 returning id")).toEqual([]);
  expect(await as(ben, "delete from public.item_photos returning id")).toEqual([]);
  expect(await as(ben, `select public.set_photos('${item}', '{}') as removed`)).toEqual([{ removed: [] }]);
  await expect(as(ben, `select public.set_photos('${item}', ${list(photo(9))})`)).rejects.toThrow("foreign key");
  await expect(as(ben, `insert into public.item_photos (id, item_id, user_id, position) values ('${photo(9)}', '${item}', '${ana}', 5)`)).rejects.toThrow("row-level security");
});

test("photos can be added, reordered and removed in one go", async () => {
  expect(await setPhotos(item, list(photo(2), photo(1)))).toEqual({ removed: [], now: [photo(2), photo(1)] });
  expect(await setPhotos(item, list(photo(4), photo(2)))).toEqual({ removed: [photo(1)], now: [photo(4), photo(2)] });
  const { removed, now } = await setPhotos(item, "'{}'");
  expect(removed.sort()).toEqual([photo(1), photo(2)]);
  expect(now).toEqual([]);
});

test("a photo stays with its item, and an item has six at most", async () => {
  expect((await setPhotos(item, list(photo(1), photo(3)))).now).toEqual([photo(1)]);
  await expect(setPhotos(item, list(...[1, 2, 4, 5, 6, 7, 8].map(photo)))).rejects.toThrow("check constraint");
});

test("files are private to the folder's owner", async () => {
  expect(await db.query("select public from storage.buckets where id = 'photos'")).toMatchObject({ rows: [{ public: false }] });
  const add = (folder: string) => `insert into storage.objects (bucket_id, name) values ('photos', '${folder}/${photo(9)}/full') returning name`;
  expect(await as(ana, "select name from storage.objects")).toHaveLength(1);
  expect(await as(ana, add(ana))).toHaveLength(1);
  for (const user of [ben, null]) {
    expect(await as(user, "select name from storage.objects")).toEqual([]);
    expect(await as(user, "update storage.objects set name = 'x' returning name")).toEqual([]);
    expect(await as(user, "delete from storage.objects returning name")).toEqual([]);
    await expect(as(user, add(ana))).rejects.toThrow("row-level security");
  }
  await expect(as(ana, `update storage.objects set name = '${ben}/x/full'`)).rejects.toThrow("row-level security");
});

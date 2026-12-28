import { expect, it } from "vitest";
import { categoryDraft, categoryFromRow, itemDraft, itemFromRow, rowFromDraft, type ItemDraft } from "./vault-rows";

const own = "22222222-0000-4000-8000-000000000001";
const cover = "33333333-0000-4000-8000-000000000001";
const second = "33333333-0000-4000-8000-000000000002";
const draft: ItemDraft = {
  status: "preordered", categoryId: "watches", name: "SKX007", maker: "Seiko", series: "", condition: "", notes: "", purchaseDate: "2026-12-01",
  price: 1450000, paid: 0, balanceDueOn: null, expectedRelease: "2027-03", attributes: { movement: "Automatic", year: "" }, photos: [cover, second],
};
const problem = (change: object) => itemDraft.safeParse({ ...draft, ...change }).error?.issues[0].message;

it("saves and loads an item unchanged, apart from blank details", () => {
  const row = { ...rowFromDraft(itemDraft.parse(draft)), id: "a", created_at: "now", valuations: [{ id: "v", amount_centavos: 5, valued_on: "2026-12-02" }], item_photos: [{ id: second, position: 1 }, { id: cover, position: 0 }] };
  expect(itemFromRow(row)).toEqual({
    ...draft, attributes: { movement: "Automatic" }, id: "a", createdAt: "now", valuations: [{ id: "v", amount: 5, valuedOn: "2026-12-02" }],
  });
});

it("files an item under a ready-made category or the user's own", () => {
  expect(rowFromDraft(draft)).toMatchObject({ starter_category: "watches", own_category_id: null });
  expect(rowFromDraft({ ...draft, categoryId: own })).toMatchObject({ starter_category: "other", own_category_id: own });
});

it("keeps an unknown price apart from a free one", () => {
  expect(rowFromDraft(itemDraft.parse({ ...draft, price: null })).price_centavos).toBeNull();
  expect(rowFromDraft(itemDraft.parse({ ...draft, price: 0 })).price_centavos).toBe(0);
});

it("refuses what the form would not send, with a message people can use", () => {
  expect(problem({})).toBeUndefined();
  expect(problem({ name: "  " })).toBe("Give this item a name.");
  expect(problem({ categoryId: "made-up" })).toBe("Choose a category, or add your own.");
  expect(problem({ purchaseDate: "2026-02-31" })).toBe("Check the dates and try again.");
  expect(problem({ expectedRelease: "March" })).toContain("year and month");
  expect(problem({ paid: 1450001 })).toBe("The amount paid is more than the full price.");
  expect(problem({ photos: Array.from({ length: 7 }, () => crypto.randomUUID()) })).toBe("Keep up to 6 photos.");
  expect(problem({ photos: [cover, cover] })).toBeDefined();
  expect(problem({ photos: ["../someone-else"] })).toBeDefined();
  expect(problem({ price: -1 })).toBeDefined();
  expect(problem({ price: 1.5 })).toBeDefined();
});

it("checks categories and rebuilds their fields", () => {
  expect(categoryDraft.safeParse({ name: "Pens", details: ["Nib"] }).success).toBe(true);
  expect(categoryDraft.safeParse({ name: " ", details: [] }).success).toBe(false);
  expect(categoryFromRow({ id: own, name: "Pens", details: ["Nib", "Ink"] }).fields.map(({ key }) => key)).toEqual(["own:nib", "own:ink"]);
});

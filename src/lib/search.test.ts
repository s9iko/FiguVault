import { describe, expect, it } from "vitest";
import { parseDetails, starterCategories } from "./categories";
import { createSearch, parseSort, sorts, type Sort } from "./search";
import type { Item } from "./types";

const pens = { id: "pens", name: "Fountain pens", fields: parseDetails("Nib") };
const categories = [pens, ...starterCategories];

const make = (id: string, changes: Partial<Item> = {}): Item => ({
  id, status: "owned", categoryId: "other", name: id, maker: "", series: "", condition: "", notes: "",
  purchaseDate: null, price: null, paid: 0, balanceDueOn: null, expectedRelease: null, valuations: [], attributes: {}, photos: [],
  createdAt: "2026-01-01", ...changes,
});

describe("search", () => {
  const items = [
    make("rx", { name: "Kamen Rider Black RX", maker: "S.H.Figuarts", categoryId: "action-figures", attributes: { accessories: "Yes", release: "First run" } }),
    make("pikachu", { name: "Pikachu", series: "Pokémon", categoryId: "trading-cards", condition: "Like new", attributes: { "card-number": "60/64", movement: "Automatic" } }),
    make("pop", { name: "Batman", categoryId: "funko-pops", attributes: { chase: "Yes" } }),
    make("plain-pop", { name: "Robin", categoryId: "funko-pops", attributes: { chase: "No" } }),
    make("safari", { name: "Safari", maker: "Lamy", categoryId: "pens", notes: "Gift from Ana", attributes: { "own:nib": "Fine", "own:ink": "Lilac" } }),
  ];
  const search = createSearch(items, categories);
  const find = (query: string) => items.filter(search(query)).map(({ id }) => id);

  it("matches every word, in any order and any detail", () => {
    expect(find("black kamen")).toEqual(["rx"]);
    expect(find("lamy fine")).toEqual(["safari"]);
    expect(find("kamen lamy")).toEqual([]);
    expect(find("gift")).toEqual(["safari"]);
  });
  it("ignores case, accents and punctuation", () => {
    expect(find("POKEMON")).toEqual(["pikachu"]);
    expect(find("Pokémon")).toEqual(["pikachu"]);
    for (const query of ["sh figuarts", "s.h. figuarts", "SHFiguarts", "s.h.figuarts"]) expect(find(query)).toEqual(["rx"]);
    expect(find("60/64")).toEqual(["pikachu"]);
    expect(find("kamen - rider")).toEqual(["rx"]);
  });
  it("finds items by category and condition", () => {
    expect(find("funko")).toEqual(["pop", "plain-pop"]);
    expect(find("fountain")).toEqual(["safari"]);
    expect(find("like new")).toEqual(["pikachu"]);
  });
  it("finds a yes by its label, and never by the answer", () => {
    expect(find("chase")).toEqual(["pop"]);
    expect(find("yes")).toEqual([]);
  });
  it("leaves out details the category no longer shows", () => {
    expect(find("automatic")).toEqual([]);
    expect(find("lilac")).toEqual([]);
  });
  it("matches everything when there is nothing to look for", () => {
    expect(find("  ")).toHaveLength(items.length);
    expect(find("-")).toHaveLength(items.length);
  });
});

describe("sorting", () => {
  const worth = (amount: number) => [{ id: "v", amount, valuedOn: "2026-12-01" }];
  const order = (sort: Sort, items: Item[]) => items.toSorted(sorts[sort].compare).map(({ id }) => id);

  it("puts unvalued items after free ones", () => {
    expect(order("value", [make("unknown"), make("free", { valuations: worth(0) }), make("dear", { valuations: worth(500) })])).toEqual(["dear", "free", "unknown"]);
  });
  it("counts numbers in names and ignores case", () => {
    expect(order("name", [make("Trese 10"), make("trese 2"), make("Abbey Road")])).toEqual(["Abbey Road", "trese 2", "Trese 10"]);
  });
  it("breaks ties with the newest first", () => {
    const items = [make("old"), make("new", { createdAt: "2026-02-01" })];
    expect(order("newest", items)).toEqual(["new", "old"]);
    expect(order("value", items)).toEqual(["new", "old"]);
  });
  it("falls back to recently added for a sort it does not know", () => {
    expect(parseSort("value")).toBe("value");
    expect(parseSort(null)).toBe("newest");
    expect(parseSort("toString")).toBe("newest");
  });
});

import { describe, expect, it } from "vitest";
import { describeDue } from "./dates";
import * as finance from "./finance";
import { formatPeso, parsePeso } from "./money";
import type { Item } from "./types";

const make = (changes: Partial<Item>): Item => ({
  id: "x", status: "owned", categoryId: "other", name: "Item", maker: "", series: "", condition: "", notes: "",
  purchaseDate: null, price: null, paid: 0, balanceDueOn: null, expectedRelease: null, valuations: [], attributes: {}, photos: [],
  createdAt: "2026-01-01", ...changes,
});
const worth = (amount: number, valuedOn = "2026-12-01") => [{ id: "v", amount, valuedOn }];

describe("money", () => {
  it("parses what people type", () => {
    expect(parsePeso("₱4,850")).toBe(485000);
    expect(parsePeso("19.9")).toBe(1990);
    expect(parsePeso("0")).toBe(0);
    expect(parsePeso("  ")).toBeNull();
    expect(parsePeso("-5")).toBeUndefined();
    expect(parsePeso("abc")).toBeUndefined();
    expect(parsePeso("1.234")).toBeUndefined();
  });
  it("formats pesos", () => {
    expect(formatPeso(1250000)).toBe("₱12,500");
    expect(formatPeso(1250050)).toBe("₱12,500.50");
  });
});

describe("item figures", () => {
  it("uses the latest valuation, including same-day corrections", () => {
    const valuations = [
      { id: "a", amount: 1, valuedOn: "2026-05-01" },
      { id: "b", amount: 2, valuedOn: "2026-06-01" },
      { id: "c", amount: 3, valuedOn: "2026-06-01" },
      { id: "d", amount: 4, valuedOn: "2026-01-01" },
    ];
    expect(finance.itemValue(make({ valuations }))).toBe(3);
  });
  it("keeps no value apart from a value of zero", () => {
    expect(finance.itemValue(make({}))).toBeNull();
    expect(finance.itemValue(make({ valuations: worth(0) }))).toBe(0);
  });
});

describe("collection totals", () => {
  it("counts what is valued and leaves pre-orders out", () => {
    const summary = finance.summarize([
      make({ price: 1000, valuations: worth(1500) }),
      make({ price: 2000 }),
      make({ valuations: worth(700) }),
      make({ status: "preordered", price: 9000, valuations: worth(9999) }),
    ]);
    expect(summary).toEqual({ owned: 3, totalCost: 3000, priced: 2, totalValue: 2200, valued: 2 });
  });
  it("counts something free as recorded, and something unknown as missing", () => {
    expect(finance.summarize([make({ price: 0, valuations: worth(0) }), make({})])).toEqual({ owned: 2, totalCost: 0, priced: 1, totalValue: 0, valued: 1 });
  });
  it("matches a collection worked out by hand", () => {
    // Value: 6,800.50 + 9,800 + 0 = 16,600.50. Cost: 4,200 + 0 + 650.25 = 4,850.25
    const items = [
      make({ categoryId: "action-figures", price: 420000, valuations: [...worth(680050, "2026-12-08"), ...worth(450000, "2025-11-01")] }),
      make({ categoryId: "trading-cards", valuations: worth(980000) }),
      make({ categoryId: "coins", price: 0, valuations: worth(0) }),
      make({ categoryId: "comics", price: 65025 }),
      make({ status: "preordered", categoryId: "trading-cards", price: 780000, paid: 300000 }),
    ];
    expect(finance.summarize(items)).toEqual({ owned: 4, totalCost: 485025, priced: 3, totalValue: 1660050, valued: 3 });
    expect(finance.valueByCategory(items)).toEqual([
      { categoryId: "trading-cards", value: 980000 }, { categoryId: "action-figures", value: 680050 }, { categoryId: "coins", value: 0 },
    ]);
  });
});

describe("pre-orders", () => {
  it("totals what is paid and owed on open pre-orders only", () => {
    expect(
      finance.summarizePreorders([
        make({ status: "preordered", price: 5500, paid: 1000 }),
        make({ status: "preordered", paid: 300 }),
        make({ price: 5500, paid: 500 }),
      ]),
    ).toEqual({ count: 2, paid: 1300, owed: 4500, unpriced: 1 });
  });
  it("flags balances due within 14 days or overdue, unless paid", () => {
    const base = { status: "preordered", price: 100 } as const;
    expect(finance.isDueSoon(make({ ...base, balanceDueOn: "2027-01-11" }), "2026-12-28")).toBe(true);
    expect(finance.isDueSoon(make({ ...base, balanceDueOn: "2027-01-12" }), "2026-12-28")).toBe(false);
    expect(finance.isDueSoon(make({ ...base, balanceDueOn: "2026-12-01" }), "2026-12-28")).toBe(true);
    expect(finance.isDueSoon(make({ ...base, paid: 100, balanceDueOn: "2026-12-01" }), "2026-12-28")).toBe(false);
  });
  it("describes due dates", () => {
    expect(describeDue("2026-12-27", "2026-12-28")).toBe("1 day overdue");
    expect(describeDue("2027-01-01", "2026-12-28")).toBe("Due in 4 days");
  });
});

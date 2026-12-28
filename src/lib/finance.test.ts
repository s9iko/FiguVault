import { describe, expect, it } from "vitest";
import { describeDue } from "./dates";
import * as finance from "./finance";
import { formatPercent, formatPeso, formatSigned, parsePeso } from "./money";
import type { Item } from "./types";

const make = (changes: Partial<Item>): Item => ({
  id: "x", status: "owned", categoryId: "other", name: "Item", character: "", series: "", manufacturer: "",
  productLine: "", condition: "", boxCondition: "", isFavorite: false, location: "", notes: "",
  purchaseDate: null, purchasedFrom: "", price: null, shipping: null, fees: null, paid: 0, balanceDueOn: null,
  expectedRelease: null, arrivedOn: null, valuations: [], attributes: {}, photos: [], collectionIds: [],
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
  it("formats pesos, signs and percentages", () => {
    expect(formatPeso(1250000)).toBe("₱12,500");
    expect(formatPeso(1250050)).toBe("₱12,500.50");
    expect(formatSigned(-50000)).toBe("−₱500");
    expect(formatSigned(50000)).toBe("+₱500");
    expect(formatPercent(-0.0001)).toBe("0.0%");
  });
});

describe("item figures", () => {
  it("treats shipping and fees as optional, but price as unknown when blank", () => {
    expect(finance.itemCost(make({ price: 1000 }))).toBe(1000);
    expect(finance.itemCost(make({ price: 1000, shipping: 200, fees: 50 }))).toBe(1250);
    expect(finance.itemCost(make({ shipping: 200 }))).toBeNull();
  });
  it("uses the latest valuation, including same-day corrections", () => {
    const valuations = [
      { id: "a", amount: 1, valuedOn: "2026-05-01" },
      { id: "b", amount: 2, valuedOn: "2026-06-01" },
      { id: "c", amount: 3, valuedOn: "2026-06-01" },
      { id: "d", amount: 4, valuedOn: "2026-01-01" },
    ];
    expect(finance.itemValue(make({ valuations }))).toBe(3);
  });
  it("counts a gift as pure gain with no percentage", () => {
    const gift = make({ price: 0, valuations: worth(5000) });
    expect(finance.itemProfit(gift)).toBe(5000);
    expect(finance.itemReturn(gift)).toBeNull();
  });
  it("asks for review when unvalued or stale", () => {
    expect(finance.needsReview(make({}), "2026-12-28")).toBe(true);
    expect(finance.needsReview(make({ valuations: worth(1, "2026-01-01") }), "2026-12-28")).toBe(true);
    expect(finance.needsReview(make({ valuations: worth(1) }), "2026-12-28")).toBe(false);
  });
});

describe("collection totals", () => {
  it("leaves incomplete items out of profit and pre-orders out of everything", () => {
    const summary = finance.summarize([
      make({ price: 1000, valuations: worth(1500) }),
      make({ price: 2000 }),
      make({ valuations: worth(700) }),
      make({ status: "preordered", price: 9000, valuations: worth(9999) }),
      make({ status: "cancelled", price: 9000 }),
    ]);
    expect(summary).toEqual({
      owned: 3, totalCost: 3000, totalValue: 2200, valued: 2, profit: 500, compared: 1, comparedCost: 1000,
    });
  });
});

describe("pre-orders", () => {
  it("totals what is paid and owed on open pre-orders only", () => {
    expect(
      finance.summarizePreorders([
        make({ status: "preordered", price: 5500, paid: 1000 }),
        make({ status: "preordered", paid: 300 }),
        make({ status: "cancelled", price: 5500, paid: 500 }),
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

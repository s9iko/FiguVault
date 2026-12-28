import { daysBetween } from "./dates";
import type { Centavos, Item, Valuation } from "./types";

/** The rules in docs/PROJECT_PLAN.md, section 7. */

const DUE_SOON_DAYS = 14;

/** Latest date wins; on the same date, the one recorded last. */
export const latestValuation = (item: Item): Valuation | null =>
  item.valuations.reduce<Valuation | null>(
    (latest, entry) => (latest === null || entry.valuedOn >= latest.valuedOn ? entry : latest),
    null,
  );

export const itemValue = (item: Item): Centavos | null => latestValuation(item)?.amount ?? null;

export const itemBalance = (item: Item): Centavos | null =>
  item.price === null ? null : Math.max(0, item.price - item.paid);

export const isDueSoon = (item: Item, now: string) =>
  item.status === "preordered" &&
  item.balanceDueOn !== null &&
  itemBalance(item) !== 0 &&
  daysBetween(now, item.balanceDueOn) <= DUE_SOON_DAYS;

/** `priced` and `valued` say how many of the owned items each total covers, because a missing amount is not zero. */
export function summarize(items: Item[]) {
  const owned = items.filter((item) => item.status === "owned");
  const summary = { owned: owned.length, totalCost: 0, priced: 0, totalValue: 0, valued: 0 };
  for (const item of owned) {
    const value = itemValue(item);
    if (item.price !== null) {
      summary.totalCost += item.price;
      summary.priced += 1;
    }
    if (value !== null) {
      summary.totalValue += value;
      summary.valued += 1;
    }
  }
  return summary;
}

export function summarizePreorders(items: Item[]) {
  const open = items.filter((item) => item.status === "preordered");
  return {
    count: open.length,
    paid: open.reduce((sum, item) => sum + item.paid, 0),
    owed: open.reduce((sum, item) => sum + (itemBalance(item) ?? 0), 0),
    unpriced: open.filter((item) => item.price === null).length,
  };
}

/** Earliest balance first, then earliest release, then undated. */
export function sortPreorders(items: Item[]): Item[] {
  const key = (item: Item) =>
    (itemBalance(item) !== 0 && item.balanceDueOn) || (item.expectedRelease ? `${item.expectedRelease}-28` : "9999");
  return [...items].sort((a, b) => key(a).localeCompare(key(b)));
}

export function valueByCategory(items: Item[]) {
  const totals = new Map<string, Centavos>();
  for (const item of items) {
    const value = item.status === "owned" ? itemValue(item) : null;
    if (value !== null) totals.set(item.categoryId, (totals.get(item.categoryId) ?? 0) + value);
  }
  return [...totals].map(([categoryId, value]) => ({ categoryId, value })).sort((a, b) => b.value - a.value);
}

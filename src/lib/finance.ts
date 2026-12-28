import { daysBetween } from "./dates";
import type { Centavos, Item, Valuation } from "./types";

/** The rules in docs/PROJECT_PLAN.md, section 7. */

const REVIEW_AFTER_DAYS = 183;
const DUE_SOON_DAYS = 14;

/** Unknown without a price. Blank shipping and fees add nothing. */
export const itemCost = (item: Item): Centavos | null =>
  item.price === null ? null : item.price + (item.shipping ?? 0) + (item.fees ?? 0);

/** Latest date wins; on the same date, the one recorded last. */
export const latestValuation = (item: Item): Valuation | null =>
  item.valuations.reduce<Valuation | null>(
    (latest, entry) => (latest === null || entry.valuedOn >= latest.valuedOn ? entry : latest),
    null,
  );

export const itemValue = (item: Item): Centavos | null => latestValuation(item)?.amount ?? null;

export function itemProfit(item: Item): Centavos | null {
  const cost = itemCost(item);
  const value = itemValue(item);
  return cost === null || value === null ? null : value - cost;
}

export function itemReturn(item: Item): number | null {
  const cost = itemCost(item);
  const profit = itemProfit(item);
  return profit === null || !cost ? null : profit / cost;
}

export function needsReview(item: Item, now: string): boolean {
  if (item.status !== "owned") return false;
  const latest = latestValuation(item);
  return latest === null || daysBetween(latest.valuedOn, now) > REVIEW_AFTER_DAYS;
}

export function itemBalance(item: Item): Centavos | null {
  const cost = itemCost(item);
  return cost === null ? null : Math.max(0, cost - item.paid);
}

export const isDueSoon = (item: Item, now: string) =>
  item.status === "preordered" &&
  item.balanceDueOn !== null &&
  itemBalance(item) !== 0 &&
  daysBetween(now, item.balanceDueOn) <= DUE_SOON_DAYS;

export function summarize(items: Item[]) {
  const owned = items.filter((item) => item.status === "owned");
  const summary = {
    owned: owned.length, totalCost: 0, totalValue: 0, valued: 0,
    profit: 0, compared: 0, comparedCost: 0,
  };
  for (const item of owned) {
    const cost = itemCost(item);
    const value = itemValue(item);
    if (cost !== null) summary.totalCost += cost;
    if (value !== null) {
      summary.totalValue += value;
      summary.valued += 1;
    }
    if (cost !== null && value !== null) {
      summary.profit += value - cost;
      summary.comparedCost += cost;
      summary.compared += 1;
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
    unpriced: open.filter((item) => itemCost(item) === null).length,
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

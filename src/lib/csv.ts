import { getCategory } from "./categories";
import { itemBalance, itemCost, itemProfit, itemValue } from "./finance";
import type { Centavos, Collection, Item } from "./types";

const pesos = (amount: Centavos | null) => (amount === null ? "" : (amount / 100).toFixed(2));

function cell(value: string): string {
  // Stop spreadsheets from running text as a formula. Plain numbers are safe.
  const safe = /^[=+\-@\t\r]/.test(value) && !/^-?\d+(\.\d+)?$/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

const columns: [heading: string, read: (item: Item, collections: Collection[]) => string][] = [
  ["Name", (item) => item.name],
  ["Status", (item) => item.status],
  ["Category", (item) => getCategory(item.categoryId).name],
  ["Character", (item) => item.character],
  ["Series", (item) => item.series],
  ["Manufacturer", (item) => item.manufacturer],
  ["Product line", (item) => item.productLine],
  ["Condition", (item) => item.condition],
  ["Box", (item) => item.boxCondition],
  ["Location", (item) => item.location],
  ["Favorite", (item) => (item.isFavorite ? "Yes" : "No")],
  ["Collections", (item, collections) => collections.filter(({ id }) => item.collectionIds.includes(id)).map(({ name }) => name).join("; ")],
  ["Purchase date", (item) => item.purchaseDate ?? ""],
  ["Seller", (item) => item.purchasedFrom],
  ["Price (PHP)", (item) => pesos(item.price)],
  ["Shipping (PHP)", (item) => pesos(item.shipping)],
  ["Fees (PHP)", (item) => pesos(item.fees)],
  ["Total cost (PHP)", (item) => pesos(itemCost(item))],
  ["Estimated value (PHP)", (item) => pesos(itemValue(item))],
  ["Profit or loss (PHP)", (item) => pesos(itemProfit(item))],
  ["Pre-order paid (PHP)", (item) => (item.status === "preordered" ? pesos(item.paid) : "")],
  ["Pre-order balance (PHP)", (item) => (item.status === "preordered" ? pesos(itemBalance(item)) : "")],
  ["Balance due", (item) => item.balanceDueOn ?? ""],
  ["Expected release", (item) => item.expectedRelease ?? ""],
  ["Details", (item) => getCategory(item.categoryId).fields.filter(({ key }) => item.attributes[key]).map(({ key, label }) => `${label}: ${item.attributes[key]}`).join("; ")],
  ["Notes", (item) => item.notes],
];

export const toCsv = (items: Item[], collections: Collection[]) =>
  [columns.map(([heading]) => heading), ...items.map((item) => columns.map(([, read]) => cell(read(item, collections))))]
    .map((row) => row.join(","))
    .join("\r\n");

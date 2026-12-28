import { getCategory, type Category } from "./categories";
import { itemBalance, itemValue } from "./finance";
import type { Centavos, Item } from "./types";

const pesos = (amount: Centavos | null) => (amount === null ? "" : (amount / 100).toFixed(2));

function cell(value: string): string {
  // Stop spreadsheets from running text as a formula. Plain numbers are safe.
  const safe = /^[=+\-@\t\r]/.test(value) && !/^-?\d+(\.\d+)?$/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

const columns: [heading: string, read: (item: Item, category: Category) => string][] = [
  ["Name", (item) => item.name],
  ["Status", (item) => item.status],
  ["Category", (_, category) => category.name],
  ["Maker or brand", (item) => item.maker],
  ["Series", (item) => item.series],
  ["Condition", (item) => item.condition],
  ["Bought or ordered on", (item) => item.purchaseDate ?? ""],
  ["Price (PHP)", (item) => pesos(item.price)],
  ["Estimated value (PHP)", (item) => pesos(itemValue(item))],
  ["Pre-order paid (PHP)", (item) => (item.status === "preordered" ? pesos(item.paid) : "")],
  ["Pre-order balance (PHP)", (item) => (item.status === "preordered" ? pesos(itemBalance(item)) : "")],
  ["Balance due", (item) => (item.status === "preordered" ? (item.balanceDueOn ?? "") : "")],
  ["Expected release", (item) => (item.status === "preordered" ? (item.expectedRelease ?? "") : "")],
  ["Details", (item, category) => category.fields.filter(({ key }) => item.attributes[key]).map(({ key, label }) => `${label}: ${item.attributes[key]}`).join("; ")],
  ["Notes", (item) => item.notes],
];

export const toCsv = (items: Item[], categories: Category[]) =>
  [
    columns.map(([heading]) => heading),
    ...items.map((item) => columns.map(([, read]) => cell(read(item, getCategory(item.categoryId, categories))))),
  ]
    .map((row) => row.join(","))
    .join("\r\n");

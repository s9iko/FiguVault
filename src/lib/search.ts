import { getCategory, type Category } from "./categories";
import { itemValue } from "./finance";
import type { Item } from "./types";

/** Finding things in the vault: what a search looks at, and the orders to sort by. */

/** Small letters without accents, so "pokemon" finds "Pokémon" */
const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** Without punctuation too, so "shfiguarts" finds "S.H.Figuarts" */
const bare = (text: string) => text.replace(/[^\p{L}\p{N}\s]/gu, "");

/** Everything about an item that a search looks at. Details its category no longer shows are left out. */
function searchText(item: Item, categories: Category[]) {
  const category = getCategory(item.categoryId, categories);
  const details = category.fields.map(({ key, label, type }) => {
    const value = item.attributes[key] ?? "";
    // "Yes" says nothing on its own: a chase is found by "chase"
    return type === "yesno" ? (value === "Yes" ? label : "") : value;
  });
  // New lines keep the end of one detail from running into the next
  const text = plain([item.name, item.maker, item.series, category.name, item.condition, ...details, item.notes].join("\n"));
  return `${text}\n${bare(text)}`;
}

/** Prepares the items once, so each letter typed only has to compare text. */
export function createSearch(items: Item[], categories: Category[]) {
  const texts = new Map(items.map((item) => [item.id, searchText(item, categories)]));
  /** Every word has to appear somewhere, in any order. An empty search matches everything. */
  return (query: string) => {
    const words = plain(query).split(/\s+/).filter((word) => bare(word));
    return (item: Item) => {
      const text = texts.get(item.id) ?? "";
      return words.every((word) => text.includes(word) || text.includes(bare(word)));
    };
  };
}

// "Book 2" comes before "Book 10"
const names = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const byNewest = (a: Item, b: Item) => b.createdAt.localeCompare(a.createdAt);

/** Items without a value come last: unknown is not zero */
function byValue(a: Item, b: Item) {
  const [first, second] = [itemValue(a), itemValue(b)];
  if (first === null || second === null) return Number(first === null) - Number(second === null);
  return second - first;
}

export const sorts = {
  newest: { label: "Recently added", compare: byNewest },
  name: { label: "Name", compare: (a: Item, b: Item) => names.compare(a.name, b.name) || byNewest(a, b) },
  value: { label: "Highest value", compare: (a: Item, b: Item) => byValue(a, b) || byNewest(a, b) },
};
export type Sort = keyof typeof sorts;

/** The sort named in the address, or the usual one */
export const parseSort = (value: string | null): Sort => (value !== null && Object.hasOwn(sorts, value) ? (value as Sort) : "newest");

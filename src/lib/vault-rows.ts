import { z } from "zod";
import { OTHER, parseDetails, starterCategories, type Category } from "./categories";
import { MAX_PHOTOS } from "./photos";
import type { Item } from "./types";

/** Checks what the screens send, and translates between database rows and the app's own types. */

export type ItemDraft = Omit<Item, "id" | "createdAt" | "valuations">;
export type CategoryDraft = { id?: string; name: string; details: string[] };
/** What every change gives back: the id it touched, or a message to show */
export type Saved = { id: string } | { error: string };

export const date = z.iso.date("Check the dates and try again.");
export const centavos = z.int().min(0).max(999_999_999_999);
export const uuid = z.uuid();

const isStarter = (id: string) => starterCategories.some((category) => category.id === id);
const short = (label: string) => z.string().trim().max(200, `Keep the ${label} under 200 characters.`);

export const itemDraft = z
  .object({
    status: z.enum(["owned", "preordered"]),
    categoryId: z.string().refine((id) => isStarter(id) || uuid.safeParse(id).success, "Choose a category, or add your own."),
    name: short("name").min(1, "Give this item a name."),
    maker: short("maker"),
    series: short("series"),
    condition: short("condition"),
    notes: z.string().trim().max(5000, "Keep the notes under 5,000 characters."),
    purchaseDate: date.nullable(),
    price: centavos.nullable(),
    paid: centavos,
    balanceDueOn: date.nullable(),
    expectedRelease: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Write the expected release as a year and month, such as 2027-03.").nullable(),
    attributes: z.record(z.string().max(100), z.string().max(500, "Keep each detail under 500 characters.")),
    photos: z.array(uuid).max(MAX_PHOTOS, `Keep up to ${MAX_PHOTOS} photos.`).refine((ids) => new Set(ids).size === ids.length),
  })
  .refine(({ status, price, paid }) => status === "owned" || price === null || paid <= price, "The amount paid is more than the full price.");

export const categoryDraft = z.object({
  id: uuid.optional(),
  name: z.string().trim().min(1, "Give this category a name.").max(40, "Keep the name under 40 characters."),
  details: z.array(z.string().trim().min(1).max(40, "Keep each detail under 40 characters.")).max(20, "Track up to 20 details."),
});

export const itemColumns =
  "id, status, starter_category, own_category_id, name, maker, series, condition, notes, purchase_date, price_centavos, paid_centavos, balance_due_on, expected_release, attributes, created_at, valuations(id, amount_centavos, valued_on), item_photos(id, position)";

export type ItemRow = {
  id: string;
  status: Item["status"];
  starter_category: string;
  own_category_id: string | null;
  name: string;
  maker: string;
  series: string;
  condition: string;
  notes: string;
  purchase_date: string | null;
  price_centavos: number | null;
  paid_centavos: number;
  balance_due_on: string | null;
  expected_release: string | null;
  attributes: Record<string, string>;
  created_at: string;
  valuations: { id: string; amount_centavos: number; valued_on: string }[];
  item_photos: { id: string; position: number }[];
};

export const itemFromRow = (row: ItemRow): Item => ({
  id: row.id,
  status: row.status,
  categoryId: row.own_category_id ?? row.starter_category,
  name: row.name,
  maker: row.maker,
  series: row.series,
  condition: row.condition,
  notes: row.notes,
  purchaseDate: row.purchase_date,
  price: row.price_centavos,
  paid: row.paid_centavos,
  balanceDueOn: row.balance_due_on,
  expectedRelease: row.expected_release,
  attributes: row.attributes,
  valuations: row.valuations.map((entry) => ({ id: entry.id, amount: entry.amount_centavos, valuedOn: entry.valued_on })),
  photos: row.item_photos.toSorted((a, b) => a.position - b.position).map(({ id }) => id),
  createdAt: row.created_at,
});

export function rowFromDraft(draft: ItemDraft): Omit<ItemRow, "id" | "created_at" | "valuations" | "item_photos"> {
  const starter = isStarter(draft.categoryId);
  return {
    status: draft.status,
    starter_category: starter ? draft.categoryId : OTHER,
    own_category_id: starter ? null : draft.categoryId,
    name: draft.name,
    maker: draft.maker,
    series: draft.series,
    condition: draft.condition,
    notes: draft.notes,
    purchase_date: draft.purchaseDate,
    price_centavos: draft.price,
    paid_centavos: draft.paid,
    balance_due_on: draft.balanceDueOn,
    expected_release: draft.expectedRelease,
    attributes: Object.fromEntries(Object.entries(draft.attributes).filter(([, value]) => value !== "")),
  };
}

export type CategoryRow = { id: string; name: string; details: string[] };

export const categoryFromRow = ({ id, name, details }: CategoryRow): Category => ({ id, name, fields: parseDetails(details.join(",")) });

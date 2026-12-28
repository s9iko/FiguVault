"use server";

import { revalidatePath } from "next/cache";
import { starterCategories } from "@/lib/categories";
import { createClient } from "@/lib/supabase/server";
import type { Centavos } from "@/lib/types";
import {
  categoryDraft, centavos, date, itemColumns, itemDraft, itemFromRow, rowFromDraft, uuid,
  type CategoryDraft, type ItemDraft, type ItemRow, type Saved,
} from "@/lib/vault-rows";

/**
 * Every change to the vault. Database permissions limit each one to the user's own rows,
 * so an id belonging to someone else behaves like one that doesn't exist.
 */

type Client = Awaited<ReturnType<typeof createClient>>;

const failed = { error: "That didn't save. Try again in a moment." };
const missing = { error: "This item isn't in your vault any more." };
const nameTaken = { error: "You already have a category with this name." };

const DUPLICATE = "23505";
const NO_PARENT = "23503";

/** Runs a change for the signed-in user, then has every screen reload what it shows. */
async function change(work: (supabase: Client) => Promise<Saved>, reload = true): Promise<Saved> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) return { error: "You've been signed out. Sign in again to save this." };
  const result = await work(supabase);
  if (reload && "id" in result) revalidatePath("/", "layout");
  return result;
}

type NewRow = ReturnType<typeof rowFromDraft>;
type NewValue = Pick<ItemRow["valuations"][number], "amount_centavos" | "valued_on">;

async function insertItem(supabase: Client, row: NewRow, values: NewValue[]): Promise<Saved> {
  const { data, error } = await supabase.from("items").insert(row).select("id").single();
  if (error) return error.code === NO_PARENT ? { error: "That category was deleted. Choose another one." } : failed;
  if (values.length > 0) {
    const { error: valueError } = await supabase.from("valuations").insert(values.map((value) => ({ ...value, item_id: data.id })));
    if (valueError) {
      // Otherwise trying again would add the item twice
      await supabase.from("items").delete().eq("id", data.id);
      return failed;
    }
  }
  return { id: data.id };
}

/** `today` comes from the browser, because the server is in another time zone. */
export async function addItem(draft: ItemDraft, value: Centavos | null, today: string): Promise<Saved> {
  const item = itemDraft.safeParse(draft);
  if (!item.success) return { error: item.error.issues[0].message };
  const amount = centavos.nullable().safeParse(value);
  const day = date.safeParse(today);
  if (!amount.success || !day.success) return failed;
  const values = amount.data === null ? [] : [{ amount_centavos: amount.data, valued_on: day.data }];
  return change((supabase) => insertItem(supabase, rowFromDraft(item.data), values));
}

export async function updateItem(id: string, draft: ItemDraft): Promise<Saved> {
  const item = itemDraft.safeParse(draft);
  if (!item.success) return { error: item.error.issues[0].message };
  if (!uuid.safeParse(id).success) return missing;
  return change(async (supabase) => {
    const { data, error } = await supabase.from("items").update(rowFromDraft(item.data)).eq("id", id).select("id").maybeSingle();
    if (error) return error.code === NO_PARENT ? { error: "That category was deleted. Choose another one." } : failed;
    return data ?? missing;
  });
}

/** Leaves the reload to the caller, which moves off the item's page first. */
export async function deleteItem(id: string): Promise<Saved> {
  if (!uuid.safeParse(id).success) return missing;
  return change(async (supabase) => {
    const { error } = await supabase.from("items").delete().eq("id", id);
    return error ? failed : { id };
  }, false);
}

/** Copies the values along with the item. */
export async function duplicateItem(id: string): Promise<Saved> {
  if (!uuid.safeParse(id).success) return missing;
  return change(async (supabase) => {
    const { data, error } = await supabase.from("items").select(itemColumns).eq("id", id).maybeSingle().overrideTypes<ItemRow, { merge: false }>();
    if (error) return failed;
    if (!data) return missing;
    return insertItem(supabase, rowFromDraft(itemFromRow(data)), data.valuations.map(({ amount_centavos, valued_on }) => ({ amount_centavos, valued_on })));
  });
}

/** A second value on the same day corrects the first. */
export async function setValue(id: string, amount: Centavos, today: string): Promise<Saved> {
  if (!uuid.safeParse(id).success) return missing;
  if (!centavos.safeParse(amount).success || !date.safeParse(today).success) return failed;
  return change(async (supabase) => {
    const { error } = await supabase
      .from("valuations").upsert({ item_id: id, amount_centavos: amount, valued_on: today }, { onConflict: "item_id,valued_on" });
    if (error) return error.code === NO_PARENT ? missing : failed;
    return { id };
  });
}

export async function recordPayment(id: string, amount: Centavos): Promise<Saved> {
  if (!uuid.safeParse(id).success) return missing;
  if (!centavos.min(1).safeParse(amount).success) return failed;
  return change(async (supabase) => {
    const { data, error } = await supabase.rpc("record_payment", { item: id, amount });
    if (error) return failed;
    return data ? { id } : { error: "This pre-order has changed. Reload the page and check its balance." };
  });
}

export async function markArrived(id: string): Promise<Saved> {
  if (!uuid.safeParse(id).success) return missing;
  return change(async (supabase) => {
    const { data, error } = await supabase.rpc("mark_arrived", { item: id });
    if (error) return failed;
    return data ? { id } : { error: "This is no longer a pre-order. Reload the page to see it." };
  });
}

/** Adds a category, or updates the one with the same id. */
export async function saveCategory(draft: CategoryDraft): Promise<Saved> {
  const category = categoryDraft.safeParse(draft);
  if (!category.success) return { error: category.error.issues[0].message };
  const { id, ...row } = category.data;
  if (starterCategories.some(({ name }) => name.toLowerCase() === row.name.toLowerCase())) return nameTaken;
  return change(async (supabase) => {
    const table = supabase.from("categories");
    const { data, error } = await (id ? table.update(row).eq("id", id) : table.insert(row)).select("id").maybeSingle();
    if (error) return error.code === DUPLICATE ? nameTaken : failed;
    return data ?? { error: "This category was deleted." };
  });
}

/** Its items move to Other. */
export async function deleteCategory(id: string): Promise<Saved> {
  if (!uuid.safeParse(id).success) return failed;
  return change(async (supabase) => {
    const { error } = await supabase.from("categories").delete().eq("id", id);
    return error ? failed : { id };
  });
}

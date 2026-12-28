import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { categoryFromRow, itemColumns, itemFromRow, type CategoryRow, type ItemRow } from "./vault-rows";

/** Supabase returns at most this many rows at a time */
const PAGE = 1000;

/** Everything the signed-in user keeps. Database permissions limit each query to their own rows. */
export async function loadVault() {
  const supabase = await createClient();
  const { data: session } = await supabase.auth.getClaims();
  if (!session) redirect("/sign-in");

  async function loadItems() {
    const rows: ItemRow[] = [];
    for (;;) {
      const { data, error } = await supabase
        .from("items").select(itemColumns)
        .order("created_at", { ascending: false }).order("id")
        .range(rows.length, rows.length + PAGE - 1)
        .overrideTypes<ItemRow[], { merge: false }>();
      if (error) throw new Error("Could not load the items", { cause: error });
      rows.push(...data);
      if (data.length < PAGE) return rows.map(itemFromRow);
    }
  }

  async function loadCategories() {
    const { data, error } = await supabase
      .from("categories").select("id, name, details").order("created_at")
      .overrideTypes<CategoryRow[], { merge: false }>();
    if (error) throw new Error("Could not load the categories", { cause: error });
    return data.map(categoryFromRow);
  }

  const [items, ownCategories] = await Promise.all([loadItems(), loadCategories()]);
  return { items, ownCategories };
}

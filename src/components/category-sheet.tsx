"use client";

import { saveCategory } from "@/app/(vault)/actions";
import { parseDetails, type Category } from "@/lib/categories";
import { useVault } from "@/lib/store";
import { useSave } from "@/lib/use-save";
import { Button } from "./ui/button";
import { TextField } from "./ui/field";
import { Sheet } from "./ui/sheet";

/** Creates a category, or edits the one given. */
export function CategorySheet({
  category, trigger, onSaved,
}: { category?: Category; trigger: React.ReactNode; onSaved?: (id: string) => void }) {
  const { categories } = useVault();
  const { save, pending, error, setError } = useSave();
  return (
    <Sheet
      trigger={trigger} title={category ? "Edit category" : "New category"}
      description={category ? undefined : "Cards, coins, watches, sneakers: whatever you collect."}
    >
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            // This sheet can open from inside the item form, which must not submit too
            event.stopPropagation();
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name")).trim();
            if (!name) return setError("Give this category a name.");
            const taken = categories.some((entry) => entry.id !== category?.id && entry.name.toLowerCase() === name.toLowerCase());
            if (taken) return setError("You already have a category with this name.");
            const details = parseDetails(String(data.get("details"))).map(({ label }) => label);
            save(() => saveCategory({ id: category?.id, name, details }), (id) => {
              close();
              onSaved?.(id);
            });
          }}
        >
          <TextField label="Name" name="name" defaultValue={category?.name} autoFocus error={error} maxLength={40} autoComplete="off" />
          <TextField
            label="Details to track (optional)" name="details" autoComplete="off" placeholder="Year, Grade, Set"
            defaultValue={category?.fields.map(({ label }) => label).join(", ")}
            hint={category ? "Separate with commas. Removing one hides what you filled in." : "Separate with commas. Each becomes a field on your items."}
          />
          <Button type="submit" variant="primary" disabled={pending} className="w-full">{category ? "Save category" : "Create category"}</Button>
        </form>
      )}
    </Sheet>
  );
}

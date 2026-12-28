"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { OTHER, starterCategories, type Category } from "./categories";
import { today } from "./dates";
import { createSampleItems, sampleCategories } from "./sample-data";
import type { Centavos, Item } from "./types";

/**
 * Temporary in-memory data, reset on reload. Every action here becomes a
 * server action when Supabase is connected; screens should not need to change.
 */

export type ItemDraft = Omit<Item, "id" | "createdAt" | "valuations">;

const makeId = () => Math.random().toString(36).slice(2, 10);
const timestamp = () => new Date().toISOString();

function useVaultState() {
  const [items, setItems] = useState<Item[]>(createSampleItems);
  const [ownCategories, setOwnCategories] = useState<Category[]>(sampleCategories);

  return useMemo(() => {
    const patch = (id: string, change: (item: Item) => Partial<Item>) =>
      setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change(item) } : item)));

    return {
      items,
      ownCategories,
      /** The user's own first, then the ready-made ones */
      categories: [...ownCategories, ...starterCategories],
      addItem(draft: ItemDraft, value: Centavos | null) {
        const id = makeId();
        const valuations = value === null ? [] : [{ id: makeId(), amount: value, valuedOn: today() }];
        setItems((all) => [{ ...draft, id, valuations, createdAt: timestamp() }, ...all]);
        return id;
      },
      updateItem: (id: string, draft: ItemDraft) => patch(id, () => draft),
      removeItem: (id: string) => setItems((all) => all.filter((item) => item.id !== id)),
      duplicateItem(source: Item) {
        const id = makeId();
        setItems((all) => [{ ...source, id, createdAt: timestamp() }, ...all]);
        return id;
      },
      /** A second value on the same day corrects the first. */
      setValue: (id: string, amount: Centavos) =>
        patch(id, (item) => ({
          valuations: [...item.valuations.filter(({ valuedOn }) => valuedOn !== today()), { id: makeId(), amount, valuedOn: today() }],
        })),
      recordPayment: (id: string, amount: Centavos) => patch(id, (item) => ({ paid: item.paid + amount })),
      markArrived: (id: string) => patch(id, (item) => ({ status: "owned", paid: Math.max(item.paid, item.price ?? 0) })),
      /** Adds a category, or replaces the one with the same id. */
      saveCategory({ id = makeId(), name, fields }: Omit<Category, "id"> & { id?: string }) {
        setOwnCategories((all) =>
          all.some((entry) => entry.id === id)
            ? all.map((entry) => (entry.id === id ? { id, name, fields } : entry))
            : [...all, { id, name, fields }],
        );
        return id;
      },
      /** Its items move to Other. */
      removeCategory(id: string) {
        setOwnCategories((all) => all.filter((entry) => entry.id !== id));
        setItems((all) => all.map((item) => (item.categoryId === id ? { ...item, categoryId: OTHER } : item)));
      },
    };
  }, [items, ownCategories]);
}

const VaultContext = createContext<ReturnType<typeof useVaultState> | null>(null);

const subscribe = () => () => {};

export function VaultProvider({ children }: { children: React.ReactNode }) {
  // Sample dates depend on today, so render only in the browser
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready ? <Loaded>{children}</Loaded> : <div className="min-h-dvh" aria-busy="true" />;
}

function Loaded({ children }: { children: React.ReactNode }) {
  return <VaultContext value={useVaultState()}>{children}</VaultContext>;
}

export function useVault() {
  const vault = useContext(VaultContext);
  if (!vault) throw new Error("useVault must be used inside VaultProvider");
  return vault;
}

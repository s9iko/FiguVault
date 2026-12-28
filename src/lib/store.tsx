"use client";

import { createContext, useContext, useMemo, useState, useSyncExternalStore } from "react";
import { today } from "./dates";
import { itemCost } from "./finance";
import { createSampleItems, sampleCollections } from "./sample-data";
import type { Centavos, Collection, Item } from "./types";

/**
 * Temporary in-memory data, reset on reload. Every action here becomes a
 * server action when Supabase is connected; screens should not need to change.
 */

export type ItemDraft = Omit<Item, "id" | "createdAt" | "valuations" | "arrivedOn">;

const makeId = () => Math.random().toString(36).slice(2, 10);
const timestamp = () => new Date().toISOString();

function useVaultState() {
  const [items, setItems] = useState<Item[]>(createSampleItems);
  const [collections, setCollections] = useState<Collection[]>(sampleCollections);

  return useMemo(() => {
    const patch = (id: string, change: (item: Item) => Partial<Item>) =>
      setItems((all) => all.map((item) => (item.id === id ? { ...item, ...change(item) } : item)));

    return {
      items,
      collections,
      addItem(draft: ItemDraft, value: Centavos | null) {
        const id = makeId();
        const valuations = value === null ? [] : [{ id: makeId(), amount: value, valuedOn: today() }];
        setItems((all) => [{ ...draft, id, valuations, arrivedOn: null, createdAt: timestamp() }, ...all]);
        return id;
      },
      updateItem: (id: string, draft: ItemDraft) => patch(id, () => draft),
      removeItem: (id: string) => setItems((all) => all.filter((item) => item.id !== id)),
      duplicateItem(source: Item) {
        const id = makeId();
        setItems((all) => [{ ...source, id, isFavorite: false, createdAt: timestamp() }, ...all]);
        return id;
      },
      toggleFavorite: (id: string) => patch(id, (item) => ({ isFavorite: !item.isFavorite })),
      addValuation: (id: string, amount: Centavos, valuedOn: string) =>
        patch(id, (item) => ({ valuations: [...item.valuations, { id: makeId(), amount, valuedOn }] })),
      removeValuation: (id: string, valuationId: string) =>
        patch(id, (item) => ({ valuations: item.valuations.filter((entry) => entry.id !== valuationId) })),
      recordPayment: (id: string, amount: Centavos) => patch(id, (item) => ({ paid: item.paid + amount })),
      markArrived: (id: string, fullyPaid: boolean) =>
        patch(id, (item) => ({
          status: "owned",
          arrivedOn: today(),
          paid: fullyPaid ? Math.max(item.paid, itemCost(item) ?? 0) : item.paid,
        })),
      cancelPreorder: (id: string) => patch(id, () => ({ status: "cancelled" })),
      restorePreorder: (id: string) => patch(id, () => ({ status: "preordered" })),
      addCollection(name: string, description: string) {
        setCollections((all) => [...all, { id: makeId(), name, description }]);
      },
      removeCollection(id: string) {
        setCollections((all) => all.filter((collection) => collection.id !== id));
        setItems((all) =>
          all.map((item) => ({ ...item, collectionIds: item.collectionIds.filter((entry) => entry !== id) })),
        );
      },
    };
  }, [items, collections]);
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

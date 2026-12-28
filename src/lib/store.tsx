"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { starterCategories, type Category } from "./categories";
import type { Item } from "./types";

/**
 * The signed-in user's vault, loaded by the vault layout. It is read-only: changes go
 * through src/app/(vault)/actions.ts, which reloads it.
 */
type Vault = { items: Item[]; ownCategories: Category[]; /** The user's own first, then the ready-made ones */ categories: Category[] };

const VaultContext = createContext<Vault | null>(null);

const subscribe = () => () => {};

export function VaultProvider({ items, ownCategories, children }: Omit<Vault, "categories"> & { children: React.ReactNode }) {
  const vault = useMemo(() => ({ items, ownCategories, categories: [...ownCategories, ...starterCategories] }), [items, ownCategories]);
  // Due dates depend on today where the user is, so render only in the browser
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  return ready ? <VaultContext value={vault}>{children}</VaultContext> : <div className="min-h-dvh" aria-busy="true" />;
}

export function useVault() {
  const vault = useContext(VaultContext);
  if (!vault) throw new Error("useVault must be used inside VaultProvider");
  return vault;
}

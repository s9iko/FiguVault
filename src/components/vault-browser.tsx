"use client";

import clsx from "clsx";
import { LayoutGrid, List, Search } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { categories } from "@/lib/categories";
import { today } from "@/lib/dates";
import { itemProfit, itemValue, needsReview } from "@/lib/finance";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";
import { ItemCard, ItemRow } from "./item-card";
import { EmptyState, PageHeader } from "./page-header";
import { Button, ButtonLink, IconButton } from "./ui/button";

const last = (value: number | null) => value ?? -Infinity;
const sorts: Record<string, { label: string; compare: (a: Item, b: Item) => number }> = {
  newest: { label: "Recently added", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  name: { label: "Name", compare: (a, b) => a.name.localeCompare(b.name) },
  value: { label: "Highest value", compare: (a, b) => last(itemValue(b)) - last(itemValue(a)) || 0 },
  profit: { label: "Biggest gain", compare: (a, b) => last(itemProfit(b)) - last(itemProfit(a)) || 0 },
};

const matches = (item: Item, query: string) => {
  const text = [item.name, item.character, item.series, item.manufacturer, item.productLine, item.location].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
};

export function VaultBrowser() {
  const { items } = useVault();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const filter = params.get("show") ?? "all";
  const sort = sorts[params.get("sort") ?? ""] ? params.get("sort")! : "newest";
  const asList = params.get("view") === "list";

  // Filters live in the address, so going back to the vault keeps them
  function setParam(key: string, value: string, fallback: string) {
    const next = new URLSearchParams(window.location.search);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  }
  function search(value: string) {
    setQuery(value);
    setParam("q", value, "");
  }

  const owned = items.filter((item) => item.status === "owned");
  const now = today();
  const filters = [
    { id: "all", label: "All", test: () => true },
    { id: "favorites", label: "Favorites", test: (item: Item) => item.isFavorite },
    { id: "review", label: "Needs a value", test: (item: Item) => needsReview(item, now) },
    ...categories.map(({ id, name }) => ({ id, label: name, test: (item: Item) => item.categoryId === id })),
  ].filter(({ id, test }) => id === "all" || id === filter || owned.some(test));
  const active = filters.find(({ id }) => id === filter) ?? filters[0];
  const shown = owned.filter((item) => active.test(item) && matches(item, query.trim())).sort(sorts[sort].compare);

  if (owned.length === 0) {
    return (
      <>
        <PageHeader title="Vault" />
        <EmptyState title="Your vault is empty" body="Add your first figure. A name and category are enough to start.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Vault" detail={shown.length === owned.length ? `${owned.length} items` : `${shown.length} of ${owned.length} items`} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-0 flex-[1_1_16rem]">
          <Search aria-hidden size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-soft" />
          <input
            type="search" aria-label="Search your vault" placeholder="Search name, series or maker" value={query}
            onChange={(event) => search(event.target.value)}
            className="h-11 w-full rounded-full border border-transparent bg-surface pr-4 pl-11 placeholder:text-soft focus:border-gold focus:outline-none"
          />
        </div>
        <select
          aria-label="Sort by" value={sort} onChange={(event) => setParam("sort", event.target.value, "newest")}
          className="h-11 flex-1 rounded-full bg-surface px-4 sm:flex-none"
        >
          {Object.entries(sorts).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <IconButton label={asList ? "Show as grid" : "Show as list"} className="bg-surface" onClick={() => setParam("view", asList ? "grid" : "list", "grid")}>
          {asList ? <LayoutGrid size={18} /> : <List size={18} />}
        </IconButton>
      </div>
      <div role="group" aria-label="Filter" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0">
        {filters.map(({ id, label }) => (
          <button
            key={id} type="button" aria-pressed={id === active.id} onClick={() => setParam("show", id, "all")}
            className={clsx(
              "h-10 shrink-0 rounded-full border px-4 text-sm transition-colors duration-200",
              id === active.id ? "border-gold text-ivory" : "border-line text-soft hover:text-ivory",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title="Nothing matches" body="Try a different word or filter.">
          <Button onClick={() => { search(""); setParam("show", "all", "all"); }}>Clear search and filter</Button>
        </EmptyState>
      ) : asList ? (
        <div className="divide-y divide-line">{shown.map((item) => <ItemRow key={item.id} item={item} />)}</div>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-6">
          {shown.map((item) => <ItemCard key={item.id} item={item} morph />)}
        </div>
      )}
    </>
  );
}

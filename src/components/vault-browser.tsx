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
import { EmptyState, PageHeader } from "./page-header";
import { PieceCard, PieceRow } from "./showroom/piece";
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
      <div className="px-3 pt-6 lg:px-6 lg:pt-28">
        <PageHeader title="Vault" />
        <EmptyState title="Your vault is empty" body="Add your first figure. A name and category are enough to start.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  const count = shown.length === owned.length ? `${owned.length} items` : `${shown.length} of ${owned.length} items`;
  return (
    <div className="px-2 pt-4 sm:px-6 lg:pt-32 xl:px-14">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mb-12">
        <div className="flex items-baseline gap-4">
          <h1 className="title text-6xl lg:text-8xl">Vault</h1>
          <p aria-live="polite" className="text-soft tabular-nums">{count}</p>
        </div>
        <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:flex-1 lg:justify-end">
          <div className="relative min-w-0 flex-[1_1_100%] sm:flex-[1_1_16rem] lg:max-w-md">
            <Search aria-hidden size={18} strokeWidth={1.5} className="absolute top-1/2 left-5 -translate-y-1/2 text-soft" />
            <input
              type="search" aria-label="Search your vault" placeholder="Search name, series or maker" value={query}
              onChange={(event) => search(event.target.value)}
              className="h-12 w-full rounded-full border border-white/20 bg-white/6 pr-5 pl-12 transition-colors duration-200 placeholder:text-soft hover:border-white/35 focus:border-ivory focus:outline-none"
            />
          </div>
          <select
            aria-label="Sort by" value={sort} onChange={(event) => setParam("sort", event.target.value, "newest")}
            className="h-12 flex-1 rounded-full border border-white/20 bg-surface px-5 transition-colors duration-200 hover:border-white/35 sm:flex-none"
          >
            {Object.entries(sorts).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <IconButton label={asList ? "Show as grid" : "Show as list"} className="size-12 border border-white/20 bg-white/6" onClick={() => setParam("view", asList ? "grid" : "list", "grid")}>
            {asList ? <LayoutGrid size={18} strokeWidth={1.5} /> : <List size={18} strokeWidth={1.5} />}
          </IconButton>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[11rem_minmax(0,1fr)] lg:gap-10">
        <div
          role="group" aria-label="Filter"
          className="-mx-5 flex gap-1.5 overflow-x-auto px-5 py-1 [scrollbar-width:none] sm:-mx-10 sm:px-10 lg:sticky lg:top-28 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:p-0"
        >
          {filters.map(({ id, label }) => (
            <button
              key={id} type="button" aria-pressed={id === active.id} onClick={() => setParam("show", id, "all")}
              className={clsx(
                "h-11 shrink-0 rounded-full px-5 text-left text-[0.9375rem] whitespace-nowrap transition-colors duration-200",
                id === active.id ? "bg-ivory text-ink" : "bg-white/6 text-soft hover:text-ivory lg:bg-transparent lg:hover:bg-white/6",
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
          <div className="space-y-2">{shown.map((item) => <PieceRow key={item.id} item={item} />)}</div>
        ) : (
          <div className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5">
            {shown.map((item) => <PieceCard key={item.id} item={item} morph />)}
          </div>
        )}
      </div>
    </div>
  );
}

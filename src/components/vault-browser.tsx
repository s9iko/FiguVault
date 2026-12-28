"use client";

import clsx from "clsx";
import { LayoutGrid, List } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { itemValue } from "@/lib/finance";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";
import { LitTile } from "./lit-tile";
import { EmptyState, heading, Page, PageHeader } from "./page-header";
import { PieceCard, PieceRow } from "./piece";
import { IndexList } from "./showcase";
import { Button, ButtonLink, IconButton } from "./ui/button";
import { control, SearchField } from "./ui/field";

const last = (value: number | null) => value ?? -Infinity;
const sorts: Record<string, { label: string; compare: (a: Item, b: Item) => number }> = {
  newest: { label: "Recently added", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  name: { label: "Name", compare: (a, b) => a.name.localeCompare(b.name) },
  value: { label: "Highest value", compare: (a, b) => last(itemValue(b)) - last(itemValue(a)) || 0 },
};

const matches = (item: Item, query: string) => {
  const text = [item.name, item.maker, item.series, item.notes, ...Object.values(item.attributes)].join(" ").toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
};

export function VaultBrowser() {
  const { items, categories } = useVault();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const field = useRef<HTMLInputElement>(null);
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
  const filters = [
    { id: "all", label: "All", test: () => true },
    { id: "unvalued", label: "Not valued yet", test: (item: Item) => itemValue(item) === null },
    ...categories.map(({ id, name }) => ({ id, label: name, test: (item: Item) => item.categoryId === id })),
  ].filter(({ id, test }) => id === "all" || id === filter || owned.some(test));
  const active = filters.find(({ id }) => id === filter) ?? filters[0];
  const shown = owned.filter((item) => active.test(item) && matches(item, query.trim())).sort(sorts[sort].compare);

  if (owned.length === 0) {
    return (
      <Page>
        <PageHeader title="Vault" />
        <EmptyState title="Your vault is empty" body="Add the first thing you collect. A name and category are enough to start.">
          <ButtonLink href="/add" variant="primary" forward>Add item</ButtonLink>
        </EmptyState>
      </Page>
    );
  }

  const count = shown.length === owned.length ? `${owned.length} items` : `${shown.length} of ${owned.length} items`;
  const everything = shown.length === owned.length;
  return (
    <Page>
      <header className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-2">
        <h1 className={heading}>Vault</h1>
        <SearchField ref={field} aria-label="Search your vault" placeholder="Search your vault" value={query} onSearch={search} enterKeyHint="search" />
      </header>

      <div className="mt-6 grid grid-cols-1 gap-x-10 gap-y-5 lg:mt-12 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <div role="group" aria-label="Filter" className="min-w-0 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
          <IndexList
            entries={filters.map(({ id, label }) => ({ id, name: label }))} current={active.id} onPick={(id) => setParam("show", id, "all")}
            className="max-lg:-mx-4 max-lg:flex max-lg:gap-6 max-lg:overflow-x-auto max-lg:px-4 max-lg:[scrollbar-width:none] sm:max-lg:-mx-8 sm:max-lg:px-8"
          />
        </div>

        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p aria-live="polite" className="text-soft">{count}</p>
            <div className="flex items-center gap-2">
              <select
                aria-label="Sort by" value={sort} onChange={(event) => setParam("sort", event.target.value, "newest")}
                className={clsx(control, "h-11 w-auto!")}
              >
                {Object.entries(sorts).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
              </select>
              <IconButton label={asList ? "Show as grid" : "Show as list"} onClick={() => setParam("view", asList ? "grid" : "list", "grid")}>
                {asList ? <LayoutGrid size={18} strokeWidth={1.75} /> : <List size={18} strokeWidth={1.75} />}
              </IconButton>
            </div>
          </div>

          {shown.length === 0 ? (
            <EmptyState title="Nothing matches" body="Try a different word or filter.">
              <Button onClick={() => { search(""); setParam("show", "all", "all"); }}>Clear search and filter</Button>
            </EmptyState>
          ) : asList ? (
            <div className="space-y-2">{shown.map((item) => <PieceRow key={item.id} item={item} />)}</div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {shown.map((item) => <PieceCard key={item.id} item={item} morph />)}
              {everything && <LitTile href="/add" className="min-h-52">Add item</LitTile>}
            </div>
          )}
        </div>
      </div>
    </Page>
  );
}

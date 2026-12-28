"use client";

import clsx from "clsx";
import { useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import type { Category } from "@/lib/categories";
import { itemValue, summarize } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";

const stem = (word: string) => word.toLowerCase().replace(/e?s?$/, "");

/** "pokemon cards" finds Trading cards: the last word typed has to be in the category's name. */
function findCategory(query: string, categories: Category[]) {
  const last = stem(query.split(/\s+/).at(-1) ?? "");
  if (last.length < 3 || last === "and") return undefined;
  return categories.find(({ name }) => name.split(" ").some((word) => stem(word) === last));
}

/** Say what you collect and the example vault answers, even for something it has never heard of. */
export function CollectExplorer({ items, categories }: { items: Item[]; categories: Category[] }) {
  const [query, setQuery] = useState("");
  const typed = query.trim();
  const used = categories.filter(({ id }) => items.some((item) => item.categoryId === id));
  const category = used.find(({ name }) => name === typed) ?? findCategory(typed, used);
  const shown = typed ? items.filter((item) => item.categoryId === category?.id) : items;
  const total = summarize(shown);
  const only = category && shown.length === 1 ? shown[0] : undefined;
  const isNew = typed !== "" && !category;

  return (
    <div className="smoke [--smoke:0.88] rounded-[2rem] p-3 text-left sm:rounded-[2.5rem] sm:p-5">
      <div className="px-3 pt-3 pb-5 sm:px-4">
        <label htmlFor="collect" className="text-soft">What do you collect?</label>
        <input
          id="collect" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={40}
          placeholder="Type anything" autoComplete="off" enterKeyHint="done"
          className="mt-1 w-full border-b border-white/25 bg-transparent pb-3 text-3xl font-light tracking-tight transition-colors duration-200 placeholder:text-soft hover:border-white/45 focus:border-ivory focus:outline-none sm:text-5xl"
        />
      </div>

      <div role="group" aria-label="Example collections" className="-mx-3 flex gap-1.5 overflow-x-auto px-6 py-1 [scrollbar-width:none] sm:-mx-5 sm:px-9 lg:flex-wrap">
        {[{ id: "all", name: "Everything" }, ...used].map(({ id, name }) => {
          const active = id === "all" ? !typed : id === category?.id;
          return (
            <button
              key={id} type="button" aria-pressed={active} onClick={() => setQuery(id === "all" ? "" : name)}
              className={clsx(
                "h-11 shrink-0 rounded-full px-5 text-[0.9375rem] whitespace-nowrap transition-colors duration-200",
                active ? "bg-ivory text-obsidian" : "bg-white/6 text-soft hover:text-ivory",
              )}
            >
              {name}
            </button>
          );
        })}
      </div>

      {/* Holds its height, so the page below stays put while typing */}
      <div className="mt-4 lg:min-h-[33rem]">
        {isNew ? (
          <div className="case animate-fade grid min-h-80 content-center justify-items-center rounded-[1.75rem] px-6 py-12 text-center lg:min-h-[33rem]">
            <p className="max-w-full text-4xl font-light tracking-tight wrap-break-word sm:text-6xl">{typed}</p>
            <p className="mt-5 mb-7 max-w-md text-soft">There&apos;s room for that. Make it a category, choose the details you want to track and add your first piece.</p>
            <ButtonLink href="/sign-up" variant="primary">Create your vault</ButtonLink>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 px-3 pt-2 pb-5 sm:px-4">
              <p aria-live="polite">
                <span className="block text-sm text-soft">{category ? category.name : "Everything together"}</span>
                <span className="mt-1 block text-4xl leading-none font-light tracking-tight tabular-nums sm:text-5xl">
                  {total.valued ? formatPeso(total.totalValue) : "Not valued yet"}
                </span>
              </p>
              <p className="text-sm text-soft">
                {category ? `Keeps track of ${category.fields.map(({ label }) => label.toLowerCase()).join(", ")}` : `${total.owned} example pieces, one vault`}
              </p>
            </div>
            {only && category ? (
              <div className="case animate-fade grid content-between gap-12 rounded-[1.75rem] p-6 sm:p-9 lg:min-h-[26.5rem]">
                <div>
                  <h3 className="text-3xl font-light tracking-tight wrap-break-word sm:text-5xl">{only.name}</h3>
                  <p className="mt-3 text-soft">{only.price === 0 ? "A gift" : only.price !== null && `Bought for ${formatPeso(only.price)}`}</p>
                </div>
                <dl className="flex flex-wrap gap-x-12 gap-y-5">
                  {category.fields.filter(({ key }) => only.attributes[key]).map(({ key, label, unit }) => (
                    <div key={key}>
                      <dt className="text-sm text-soft">{label}</dt>
                      <dd className="mt-1 text-xl font-light">{only.attributes[key]}{unit && ` ${unit}`}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : (
            <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
              {shown.map((item, index) => {
                const value = itemValue(item);
                return (
                  // Phones show the first few; the filters reach the rest
                  <li key={item.id} className={clsx("min-h-17 items-center justify-between gap-4 rounded-3xl bg-white/6 px-5 py-3", index > 4 ? "hidden lg:flex" : "flex")}>
                    <div className="min-w-0">
                      <h3 className="truncate font-medium">{item.name}</h3>
                      <p className="mt-0.5 truncate text-sm text-soft">{categories.find(({ id }) => id === item.categoryId)?.name}</p>
                    </div>
                    <p className="shrink-0 text-sm tabular-nums">{value === null ? <span className="text-soft">Not valued yet</span> : formatPeso(value)}</p>
                  </li>
                );
              })}
            </ul>
            )}
          </>
        )}
      </div>
    </div>
  );
}

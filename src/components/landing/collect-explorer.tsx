"use client";

import clsx from "clsx";
import { ChevronLeft, Plus, Search, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { Category } from "@/lib/categories";
import { itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";
import { CreateVault } from "./cta";

const stem = (word: string) => word.toLowerCase().replace(/e?s?$/, "");

/** "pokemon cards" finds Trading cards: the last word typed has to be in the category's name. */
function findCategory(query: string, categories: Category[]) {
  const last = stem(query.split(/\s+/).at(-1) ?? "");
  if (last.length < 3 || last === "and") return undefined;
  return categories.find(({ name }) => name.split(" ").some((word) => stem(word) === last));
}

const worth = (item: Item) => {
  const value = itemValue(item);
  return value === null ? "Not valued yet" : formatPeso(value);
};

/** Tall boxes on the wide layout, for the upright pieces */
const tall = ["action-figures", "trading-cards"];

/** A wall of boxes, one per category. Say what you collect and yours opens, even if nobody has heard of it. */
export function CollectExplorer({ items, categories, heading }: { items: Item[]; categories: Category[]; heading: React.ReactNode }) {
  const [query, setQuery] = useState("");
  // The box that grows into the open one, and shrinks back
  const [morph, setMorph] = useState<string>();
  const field = useRef<HTMLInputElement>(null);
  const typed = query.trim();
  const used = items.flatMap((item) => categories.find(({ id }) => id === item.categoryId) ?? []);
  const category = used.find(({ name }) => name === typed) ?? findCategory(typed, used);
  const item = items.find(({ categoryId }) => categoryId === category?.id);

  const go = (next: string, id: string | undefined) => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || still) return setQuery(next);
    flushSync(() => setMorph(id));
    void document.startViewTransition(() => flushSync(() => setQuery(next))).finished.finally(() => setMorph(undefined));
  };
  const shared = (id: string) => (morph === id ? ({ viewTransitionName: "box", viewTransitionClass: "morph" } as React.CSSProperties) : undefined);

  return (
    <div>
      <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-2">
        {heading}
        <div className="relative">
          <Search aria-hidden size={22} strokeWidth={1.75} className="absolute top-1/2 left-5 -translate-y-1/2 text-soft" />
          <input
            ref={field} id="collect" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={40}
            placeholder="Type anything" autoComplete="off" enterKeyHint="done"
            className="h-16 w-full rounded-xl border border-rim bg-surface pr-16 pl-14 text-xl tracking-tight caret-gold transition-colors duration-200 placeholder:text-soft hover:border-white/60 focus:border-gold focus:outline-none"
          />
          {query && (
            <button
              type="button" aria-label="Clear"
              onClick={() => {
                setQuery("");
                field.current?.focus();
              }}
              className="absolute top-1/2 right-2.5 grid size-11 -translate-y-1/2 place-items-center rounded-lg text-soft transition-colors hover:text-ivory"
            >
              <X size={20} strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>

      {/* Holds its height, so the page below stays put while typing */}
      <div className="mt-8 lg:mt-12 lg:min-h-[43.5rem]">
        {!typed ? (
          <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:auto-rows-[14rem]">
            {used.map(({ id, name }) => (
              <li key={id} className={clsx(tall.includes(id) && "lg:row-span-2", id === "watches" && "lg:col-span-2", "max-lg:h-52")}>
                <button
                  type="button" onClick={() => go(name, id)} style={shared(id)}
                  className="slab group relative block size-full overflow-hidden rounded-2xl text-left transition duration-300 hover:brightness-135 active:scale-[0.985]"
                >
                  <Image
                    src={`/pieces/${id}.webp`} alt="" fill sizes="(min-width: 768px) 24rem, 50vw"
                    className={clsx(
                      "object-contain transition-transform duration-500 ease-out group-hover:scale-106",
                      id === "watches" ? "p-2 max-lg:pb-9 lg:object-right lg:pr-10" : tall.includes(id) ? "px-2 pt-2 pb-10" : "px-2 pt-1 pb-9",
                    )}
                  />
                  <span className="absolute inset-x-5 bottom-4 leading-snug">{name}</span>
                </button>
              </li>
            ))}
            <li className="max-lg:h-52 lg:col-span-2">
              <button type="button" onClick={() => field.current?.focus()} className="lit group relative block size-full rounded-2xl text-left transition duration-200 hover:brightness-105 active:scale-[0.985]">
                <Plus aria-hidden strokeWidth={1.25} className="absolute top-4 right-4 size-14 transition-transform duration-500 ease-out group-hover:rotate-90 lg:size-20" />
                <span className="headline absolute bottom-4 left-5 text-3xl lg:text-5xl">Yours</span>
              </button>
            </li>
          </ul>
        ) : (
          <div aria-live="polite" className="grid gap-3 lg:min-h-[43.5rem] lg:grid-cols-2">
            <div
              style={category && shared(category.id)}
              className={clsx("relative aspect-square overflow-hidden rounded-[1.25rem] sm:aspect-[4/3] lg:aspect-auto", category ? "slab" : "lit")}
            >
              {category ? (
                <Image src={`/pieces/${category.id}.webp`} alt="" fill sizes="(min-width: 1024px) 44rem, 100vw" className="object-contain p-[7%]" />
              ) : (
                <p className="headline absolute inset-x-6 bottom-6 text-5xl wrap-anywhere sm:inset-x-9 sm:bottom-9 sm:text-7xl">{typed}</p>
              )}
            </div>
            <div className="slab flex flex-col rounded-[1.25rem] p-6 sm:p-9">
              <button type="button" onClick={() => go("", category?.id)} className="-ml-2 flex min-h-11 items-center gap-1 self-start pr-3 text-soft transition-colors hover:text-ivory">
                <ChevronLeft size={20} strokeWidth={1.75} />All boxes
              </button>
              {category && item ? (
                <>
                  <h3 className="headline mt-4 text-4xl sm:text-6xl">{category.name}</h3>
                  <p className="mt-4 text-lg leading-snug text-soft">
                    Keeps track of {new Intl.ListFormat("en").format(category.fields.map(({ label }) => label.toLowerCase()))}.
                  </p>
                  <dl className="mt-10 lg:mt-auto">
                    {[
                      ["Example", item.name],
                      ...category.fields.filter(({ key }) => item.attributes[key]).map(({ key, label, unit }) => [label, `${item.attributes[key]}${unit ? ` ${unit}` : ""}`]),
                      ["Paid", item.price === 0 ? "A gift" : item.price === null ? "Not recorded" : formatPeso(item.price)],
                      ["Worth", worth(item)],
                    ].map(([label, value]) => (
                      <div key={label} className="flex min-h-14 items-center justify-between gap-6 border-t border-line py-2">
                        <dt className="text-soft">{label}</dt>
                        <dd className="text-right text-lg">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <div className="mt-auto pt-10">
                  <h3 className="headline text-4xl sm:text-6xl">There&apos;s room for that</h3>
                  <p className="mt-5 mb-8 max-w-md text-lg leading-snug text-soft">Make it a category, choose the details you want to track and add your first piece. It works like all the others.</p>
                  <CreateVault />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

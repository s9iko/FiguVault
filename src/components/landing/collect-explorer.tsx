"use client";

import clsx from "clsx";
import { ChevronLeft, Plus, Search, X } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { ButtonLink } from "@/components/ui/button";
import type { Category } from "@/lib/categories";
import { itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";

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

/** A wall of boxes, one per category. Say what you collect and yours opens, even if nobody has heard of it. */
export function CollectExplorer({ items, categories }: { items: Item[]; categories: Category[] }) {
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
      <div className="relative mx-auto max-w-[44rem]">
        <Search aria-hidden size={22} strokeWidth={1.75} className="absolute top-1/2 left-6 -translate-y-1/2 text-soft" />
        <input
          ref={field} id="collect" value={query} onChange={(event) => setQuery(event.target.value)} maxLength={40}
          placeholder="Type anything" autoComplete="off" enterKeyHint="done"
          className="h-16 w-full rounded-full border border-line bg-surface pr-16 pl-15 text-xl font-light tracking-tight transition-colors duration-200 placeholder:text-soft hover:border-white/30 focus:border-ivory focus:outline-none sm:h-18 sm:text-2xl"
        />
        {query && (
          <button
            type="button" aria-label="Clear"
            onClick={() => {
              setQuery("");
              field.current?.focus();
            }}
            className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full text-soft transition-colors hover:text-ivory"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        )}
      </div>

      {/* Holds its height, so the page below stays put while typing */}
      <div className="mt-8 sm:mt-12 lg:min-h-[33.5rem]">
        {!typed ? (
          <ul className="mx-auto grid max-w-[68rem] grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-x-5 sm:gap-y-7 lg:grid-cols-5 lg:gap-y-10">
            {used.map(({ id, name }) => (
              <li key={id}>
                <button type="button" onClick={() => go(name, id)} className="group w-full text-center">
                  <span
                    style={shared(id)}
                    className="case relative block aspect-square overflow-hidden rounded-[26%] shadow-[inset_0_1px_1px_rgb(255_255_255/0.28),inset_0_-10px_20px_-12px_rgb(0_0_0/0.8)] transition duration-300 group-hover:brightness-125 group-active:scale-95"
                  >
                    <Image src={`/pieces/${id}.webp`} alt="" fill sizes="(min-width: 1024px) 12rem, 33vw" className="object-contain p-[9%] transition-transform duration-300 ease-out group-hover:scale-108" />
                  </span>
                  <span className="mt-2.5 block text-sm leading-snug text-balance sm:text-[0.9375rem]">{name}</span>
                </button>
              </li>
            ))}
            <li className="col-span-2 sm:col-span-1 lg:col-span-3">
              <button type="button" onClick={() => field.current?.focus()} className="group w-full text-center">
                <span className="grid h-[calc((100vw-4rem)/3)] place-items-center rounded-[1.75rem] border border-dashed border-white/30 text-soft transition-colors duration-200 group-hover:border-ivory group-hover:text-ivory sm:aspect-square sm:h-auto sm:rounded-[26%] lg:aspect-[3.21] lg:rounded-[2.75rem]">
                  <Plus size={30} strokeWidth={1.25} />
                </span>
                <span className="mt-2.5 block text-sm leading-snug sm:text-[0.9375rem]">Yours</span>
              </button>
            </li>
          </ul>
        ) : (
          <div aria-live="polite" className="grid gap-4 lg:min-h-[33.5rem] lg:grid-cols-2">
            <div
              style={category && shared(category.id)}
              className="case relative aspect-square overflow-hidden rounded-[2.5rem] shadow-[inset_0_1px_1px_rgb(255_255_255/0.28),inset_0_-40px_60px_-40px_rgb(0_0_0/0.8)] sm:aspect-[4/3] lg:aspect-auto"
            >
              {category ? (
                <Image src={`/pieces/${category.id}.webp`} alt="" fill sizes="(min-width: 1024px) 44rem, 100vw" className="object-contain p-[7%]" />
              ) : (
                <p className="glass absolute inset-x-6 top-1/2 mx-auto w-fit max-w-[calc(100%-3rem)] -translate-y-1/2 rounded-3xl px-8 py-5 text-center text-3xl font-light tracking-tight wrap-break-word sm:text-5xl">{typed}</p>
              )}
            </div>
            <div className="flex flex-col rounded-[2.5rem] bg-surface p-6 sm:p-9">
              <button type="button" onClick={() => go("", category?.id)} className="-ml-2 flex min-h-11 items-center gap-1 self-start pr-3 text-soft transition-colors hover:text-ivory">
                <ChevronLeft size={20} strokeWidth={1.75} />All boxes
              </button>
              {category && item ? (
                <>
                  <h3 className="mt-4 text-3xl font-light tracking-tight sm:text-5xl">{category.name}</h3>
                  <p className="mt-3 text-soft">
                    Keeps track of {new Intl.ListFormat("en").format(category.fields.map(({ label }) => label.toLowerCase()))}.
                  </p>
                  <dl className="mt-8 overflow-hidden rounded-[1.25rem] bg-white/6 lg:mt-auto">
                    {[
                      ["Example", item.name],
                      ...category.fields.filter(({ key }) => item.attributes[key]).map(({ key, label, unit }) => [label, `${item.attributes[key]}${unit ? ` ${unit}` : ""}`]),
                      ["Paid", item.price === 0 ? "A gift" : item.price === null ? "Not recorded" : formatPeso(item.price)],
                      ["Worth", worth(item)],
                    ].map(([label, value], row) => (
                      <div key={label} className={clsx("mx-5 flex min-h-12 items-center justify-between gap-6 py-2", row > 0 && "border-t border-line")}>
                        <dt className="text-soft">{label}</dt>
                        <dd className="text-right tabular-nums">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              ) : (
                <div className="my-auto py-8">
                  <h3 className="text-3xl font-light tracking-tight sm:text-5xl">There&apos;s room for that</h3>
                  <p className="mt-4 mb-8 max-w-md text-soft">Make it a category, choose the details you want to track and add your first piece. It works like all the others.</p>
                  <ButtonLink href="/sign-up" variant="primary">Create your vault</ButtonLink>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { getCategory } from "@/lib/categories";
import { describeDue, formatMonth, today } from "@/lib/dates";
import { isDueSoon, itemBalance, itemValue, summarize, summarizePreorders } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";
import { Amount } from "./amount";
import { PieceArt } from "./piece";
import { FrontCard, IndexList, Showcase } from "./showcase";

/** Says what a total leaves out, and leads to those items. */
function Coverage({ show, children }: { show: string; children: React.ReactNode }) {
  return <Link href={`/vault?show=${show}`} className="mt-2 inline-block py-1 text-sm text-soft underline-offset-4 hover:underline">{children}</Link>;
}

/** The gold card: everything you own as one number. */
function Total({ items }: { items: Item[] }) {
  const { totalValue, totalCost, valued, priced, owned } = summarize(items);
  // Nothing recorded is unknown, not ₱0
  const noValues = owned > 0 && valued === 0;
  const noPrices = owned > 0 && priced === 0;
  return (
    <section className="lit relative z-10 min-w-0 rounded-box p-5 sm:p-6">
      <h2>Estimated collection value</h2>
      {noValues ? (
        <p className="mt-3 text-4xl leading-none font-medium tracking-tight">Not valued yet</p>
      ) : (
        <Amount value={totalValue} className="mt-3 text-[clamp(2.75rem,14vw,4rem)] leading-none font-medium tracking-[-0.04em] lg:text-[clamp(2.5rem,4.4vw,5rem)]" />
      )}
      {valued < owned && <Coverage show="unvalued">Based on {valued} of {owned} items</Coverage>}
      <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-4">
        {[["Total cost", noPrices ? "Not recorded" : formatPeso(totalCost)], ["Items owned", owned]].map(([label, value]) => (
          <div key={label} className="flex items-baseline gap-2">
            <dt className="text-sm text-soft">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {priced < owned && <Coverage show="unpriced">Cost based on {priced} of {owned} items</Coverage>}
    </section>
  );
}

function Upcoming({ items, upcoming }: { items: Item[]; upcoming: Item[] }) {
  const now = today();
  const { owed, count, unpriced } = summarizePreorders(items);
  return (
    <section className="slab relative z-10 min-w-0 rounded-box px-5 pt-4 pb-2 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:self-end">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-medium tracking-tight">Pre-orders</h2>
        <Link href="/preorders" className="-mr-2 grid min-h-11 place-items-center px-2 text-sm text-soft underline-offset-4 hover:text-ivory hover:underline">See all</Link>
      </div>
      {upcoming.length === 0 ? (
        <p className="pb-3 text-soft">Nothing on the way.</p>
      ) : (
        <>
          <p className="pb-4 text-soft">
            Still to pay <span className="text-ivory">{unpriced === count ? "not known yet" : formatPeso(owed)}</span>
            {unpriced > 0 && `, ${unpriced} without a price`}
          </p>
          <ul>
            {upcoming.map((item) => {
              const balance = itemBalance(item);
              return (
                <li key={item.id} className="border-t border-line">
                  <Link href={`/vault/${item.id}`} className="group flex min-h-16 items-center justify-between gap-4 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate underline-offset-4 group-hover:underline">{item.name}</span>
                      <span className={clsx("text-sm", isDueSoon(item, now) ? "font-medium text-ember" : "text-soft")}>
                        {item.balanceDueOn && balance !== 0
                          ? describeDue(item.balanceDueOn, now)
                          : item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No date yet"}
                      </span>
                    </span>
                    <span className="shrink-0 text-lg tracking-tight">{balance === null ? "No price" : balance === 0 ? "Paid" : formatPeso(balance)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}

/** The first screen: your total, one piece at a time in the card, and what is still on the way. */
export function OverviewShowcase({ pieces, upcoming }: { pieces: Item[]; upcoming: Item[] }) {
  const { items, categories } = useVault();
  const [index, setIndex] = useState(0);
  const [forward, setForward] = useState(true);
  const position = Math.min(index, pieces.length - 1);
  const item = pieces[position];
  const value = itemValue(item);

  const show = (next: number, ahead: boolean) => {
    setForward(ahead);
    setIndex((next + pieces.length) % pieces.length);
  };

  return (
    <Showcase aria-label="Your collection">
      <div aria-hidden className="dots absolute inset-x-0 bottom-0 -z-10 h-2/3" />
      <Total items={items} />

      <FrontCard
        label="On display" turn={pieces.length > 1 ? (steps) => show(position + steps, steps > 0) : undefined}
        caption={
          <>
            <Link key={item.id} href={`/vault/${item.id}`} className="animate-fade line-clamp-2 text-lg leading-snug font-medium underline-offset-4 hover:underline">{item.name}</Link>
            <p className="text-sm text-soft">{value === null ? "Not valued yet" : <>Value <span className="text-ivory">{formatPeso(value)}</span></>}</p>
          </>
        }
      >
        <Link href={`/vault/${item.id}`} aria-hidden tabIndex={-1} className="group grid min-h-0 flex-1 overflow-hidden rounded-well">
          <span key={item.id} style={{ "--turn": forward ? "7%" : "-7%" } as React.CSSProperties} className="animate-turn grid">
            <PieceArt item={item} full label className="rounded-well" />
          </span>
        </Link>
      </FrontCard>

      <div className="relative z-10 hidden min-w-0 self-end lg:col-start-1 lg:row-start-2 lg:block">
        <IndexList
          entries={pieces.map((piece) => ({
            id: piece.id, name: piece.name,
            detail: [piece.maker, piece.series].filter(Boolean).join(", ") || getCategory(piece.categoryId, categories).name,
          }))}
          current={item.id}
          onPick={(id) => {
            const next = pieces.findIndex((piece) => piece.id === id);
            show(next, next > position);
          }}
        />
      </div>

      <Upcoming items={items} upcoming={upcoming} />
    </Showcase>
  );
}

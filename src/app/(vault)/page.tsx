"use client";

import { ArrowUpRight, ChevronRight } from "lucide-react";
import Link from "next/link";
import { ValueSheet } from "@/components/money-sheets";
import { EmptyState, PageHeader } from "@/components/page-header";
import { Profit } from "@/components/profit";
import { PieceArt, PieceCard } from "@/components/showroom/piece";
import { Stage, StageCut } from "@/components/showroom/stage";
import { Button, ButtonLink } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { describeDue, formatDate, formatMonth, today } from "@/lib/dates";
import {
  isDueSoon, itemBalance, latestValuation, needsReview, sortPreorders, summarize, summarizePreorders, valueByCategory,
} from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

const heading = "title text-[2rem] sm:text-[2.75rem]";

function More({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line px-5 text-[0.9375rem] transition-colors duration-200 hover:bg-white/10">
      {children}<ArrowUpRight aria-hidden size={16} strokeWidth={1.5} />
    </Link>
  );
}

export default function OverviewPage() {
  const { items } = useVault();
  const now = today();
  const total = summarize(items);
  const preorders = summarizePreorders(items);
  const upcoming = sortPreorders(items.filter((item) => item.status === "preordered")).slice(0, 3);
  const review = items.filter((item) => needsReview(item, now));
  const breakdown = valueByCategory(items);
  const owned = items.filter((item) => item.status === "owned").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const recent = owned.slice(0, 4);
  // Favorites first, then the newest. With nothing owned yet, show what is coming.
  const onDisplay = [...owned].sort((a, b) => Number(b.isFavorite) - Number(a.isFavorite)).slice(0, 6);
  const pieces = onDisplay.length > 0 ? onDisplay : upcoming;

  if (items.length === 0) {
    return (
      <div className="px-3 pt-6 lg:px-6 lg:pt-28">
        <PageHeader title="Overview" />
        <EmptyState title="Start your vault" body="Add a figure, kit or statue and its cost and value will show up here.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
      </div>
    );
  }

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <div className="relative">
        <Stage pieces={pieces} />

        <StageCut>
          <dl className="grid w-full grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-[1.5fr_1.3fr_1fr_auto] xl:gap-x-7">
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-sm text-soft">Estimated collection value</dt>
              <dd className="mt-1 text-5xl leading-none font-light tracking-tight tabular-nums sm:text-[2.5rem]">{formatPeso(total.totalValue)}</dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-sm text-soft">Profit or loss</dt>
              <dd className="mt-1.5 text-lg whitespace-nowrap">
                <Profit amount={total.compared ? total.profit : null} ratio={total.comparedCost ? total.profit / total.comparedCost : null} />
                {total.compared === 0 && "Not available yet"}
              </dd>
              {total.compared < total.owned && (
                <dd className="mt-0.5 text-[0.8125rem] text-muted">Based on {total.compared} of {total.owned} items</dd>
              )}
            </div>
            <div>
              <dt className="text-sm text-soft">Total cost</dt>
              <dd className="mt-1.5 text-lg tabular-nums">{formatPeso(total.totalCost)}</dd>
            </div>
            <div>
              <dt className="text-sm text-soft">Items owned</dt>
              <dd className="mt-1.5 text-lg tabular-nums">{total.owned}</dd>
            </div>
          </dl>
        </StageCut>

        <section className="smoke mt-6 rounded-[2rem] p-3 xl:absolute xl:right-8 xl:bottom-8 xl:mt-0 xl:w-88">
          <div className="flex items-start justify-between gap-4 px-3 pt-2 pb-4">
            <div>
              <h2 className="text-lg font-medium">Pre-orders</h2>
              {upcoming.length > 0 && <p className="mt-0.5 text-sm text-white/80">Still to pay {formatPeso(preorders.owed)}</p>}
            </div>
            <Link href="/preorders" className="-my-1 grid min-h-11 content-center rounded-full px-2 text-sm text-white/80 underline-offset-4 hover:text-white hover:underline">See all</Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="px-3 pb-3 text-white/80">Nothing on the way.</p>
          ) : (
            <ul className="space-y-1.5">
              {upcoming.map((item) => {
                const balance = itemBalance(item);
                return (
                  <li key={item.id}>
                    <Link href={`/vault/${item.id}`} className="flex items-center gap-3 rounded-3xl bg-black/35 p-2 pr-3 transition-colors duration-200 hover:bg-black/55">
                      <PieceArt item={item} className="size-12 shrink-0 rounded-2xl" />
                      <span className="min-w-0 flex-1 text-sm">
                        <span className="block truncate font-medium">{item.name}</span>
                        <span className={isDueSoon(item, now) ? "text-ember" : "text-white/80"}>
                          {item.balanceDueOn && balance !== 0
                            ? describeDue(item.balanceDueOn, now)
                            : item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No date yet"}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm tabular-nums">{balance === null ? "No price" : balance === 0 ? "Paid" : formatPeso(balance)}</span>
                      <ChevronRight aria-hidden size={16} strokeWidth={1.5} className="-ml-1 shrink-0 text-white/80" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-20 space-y-24 px-2 sm:px-6 lg:mt-28 lg:space-y-32 xl:px-14">
        {recent.length > 0 && (
          <section>
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 className={heading}>Recently added</h2>
              <More href="/vault">Open vault</More>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
              {recent.map((item) => <PieceCard key={item.id} item={item} />)}
            </div>
          </section>
        )}

        {breakdown.length > 0 && (
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <h2 className={heading}>Value by category</h2>
            <ul>
              {breakdown.map(({ categoryId, value }) => (
                <li key={categoryId}>
                  <Link href={`/vault?show=${categoryId}`} className="group relative flex min-h-16 items-center justify-between gap-4 border-b border-line text-lg transition-colors hover:border-white/40">
                    <span>{getCategory(categoryId).name}</span>
                    <span className="flex items-center gap-3 tabular-nums">
                      {formatPeso(value)}
                      <ArrowUpRight aria-hidden size={18} strokeWidth={1.5} className="text-soft transition-colors group-hover:text-ivory" />
                    </span>
                    <span
                      aria-hidden className="absolute bottom-[-1.5px] left-0 h-0.5 min-w-1 rounded-full bg-ivory"
                      style={{ width: `${total.totalValue ? (value / total.totalValue) * 100 : 0}%` }}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {review.length > 0 && (
          <section className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
            <div>
              <h2 className={heading}>Needs a value</h2>
              <div className="mt-6"><More href="/vault?show=review">See all</More></div>
            </div>
            <ul className="space-y-2.5">
              {review.slice(0, 3).map((item) => {
                const latest = latestValuation(item);
                return (
                  <li key={item.id} className="flex items-center gap-3 rounded-[1.75rem] border border-line bg-surface p-2.5 pr-4 sm:gap-4">
                    <PieceArt item={item} className="size-18 shrink-0 rounded-[1.25rem]" />
                    <div className="min-w-0 flex-1">
                      <Link href={`/vault/${item.id}`} className="block truncate font-medium underline-offset-4 hover:underline">{item.name}</Link>
                      <p className="mt-0.5 truncate text-sm text-soft">{latest ? `Last valued ${formatDate(latest.valuedOn)}` : "Never valued"}</p>
                    </div>
                    <ValueSheet item={item} trigger={<Button>Update</Button>} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

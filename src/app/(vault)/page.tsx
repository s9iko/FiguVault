"use client";

import Link from "next/link";
import { ItemArt } from "@/components/item-art";
import { ItemCard } from "@/components/item-card";
import { ValueSheet } from "@/components/money-sheets";
import { EmptyState, PageHeader } from "@/components/page-header";
import { Profit } from "@/components/profit";
import { Button, ButtonLink } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { describeDue, formatDate, formatMonth, today } from "@/lib/dates";
import {
  isDueSoon, itemBalance, latestValuation, needsReview, sortPreorders, summarize, summarizePreorders, valueByCategory,
} from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

function SectionTitle({ children, href, action }: { children: React.ReactNode; href?: string; action?: string }) {
  return (
    <div className="mb-4 flex min-h-9 items-center justify-between gap-4">
      <h2 className="text-xl font-semibold tracking-tight">{children}</h2>
      {href && <Link href={href} className="py-2 text-sm text-gold">{action}</Link>}
    </div>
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
  const recent = items.filter((item) => item.status === "owned").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);

  if (items.length === 0) {
    return (
      <>
        <PageHeader title="Overview" />
        <EmptyState title="Start your vault" body="Add a figure, kit or statue and its cost and value will show up here.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
      </>
    );
  }

  return (
    <div className="space-y-14">
      <section>
        <h1 className="text-soft">Estimated collection value</h1>
        <p className="mt-2 text-[clamp(2.75rem,11vw,5.5rem)] leading-none font-semibold tracking-tighter tabular-nums">{formatPeso(total.totalValue)}</p>
        <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 sm:grid-cols-3">
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-sm text-soft">Profit or loss</dt>
            <dd className="mt-1 text-xl font-medium">
              <Profit amount={total.compared ? total.profit : null} ratio={total.comparedCost ? total.profit / total.comparedCost : null} />
              {total.compared === 0 && "Not available yet"}
            </dd>
            {total.compared < total.owned && (
              <dd className="mt-1 text-sm text-muted">Based on {total.compared} of {total.owned} items</dd>
            )}
          </div>
          <div>
            <dt className="text-sm text-soft">Total cost</dt>
            <dd className="mt-1 text-xl font-medium tabular-nums">{formatPeso(total.totalCost)}</dd>
          </div>
          <div>
            <dt className="text-sm text-soft">Items owned</dt>
            <dd className="mt-1 text-xl font-medium tabular-nums">{total.owned}</dd>
          </div>
        </dl>
      </section>

      <div className="grid grid-cols-1 gap-x-12 gap-y-14 lg:grid-cols-2">
        {breakdown.length > 0 && (
          <section>
            <SectionTitle>Value by category</SectionTitle>
            <ul className="space-y-1">
              {breakdown.map(({ categoryId, value }) => (
                <li key={categoryId}>
                  <Link href={`/vault?show=${categoryId}`} className="group block py-2.5">
                    <span className="flex justify-between gap-4 text-[0.9375rem]">
                      <span>{getCategory(categoryId).name}</span>
                      <span className="text-ivory/80 tabular-nums">{formatPeso(value)}</span>
                    </span>
                    <span aria-hidden className="mt-2.5 block h-1.5 overflow-hidden rounded-full bg-surface">
                      <span
                        className="block h-full min-w-1 rounded-full bg-ivory/45 transition-colors group-hover:bg-ivory/70"
                        style={{ width: `${total.totalValue ? (value / total.totalValue) * 100 : 0}%` }}
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <SectionTitle href="/preorders" action="See all">Pre-orders</SectionTitle>
          <div className="rounded-card bg-surface p-6">
            {upcoming.length === 0 ? (
              <p className="text-soft">Nothing on the way.</p>
            ) : (
              <>
                <p className="text-sm text-soft">Still to pay</p>
                <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{formatPeso(preorders.owed)}</p>
                <ul className="mt-4 divide-y divide-line">
                  {upcoming.map((item) => {
                    const balance = itemBalance(item);
                    return (
                      <li key={item.id}>
                        <Link href={`/vault/${item.id}`} className="flex items-center justify-between gap-4 py-3.5">
                          <span className="min-w-0">
                            <span className="block truncate">{item.name}</span>
                            <span className={isDueSoon(item, now) ? "text-sm text-gold" : "text-sm text-soft"}>
                              {item.balanceDueOn && balance !== 0
                                ? describeDue(item.balanceDueOn, now)
                                : item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No date yet"}
                            </span>
                          </span>
                          <span className="shrink-0 tabular-nums">{balance === null ? "No price" : balance === 0 ? "Paid" : formatPeso(balance)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </section>
      </div>

      {review.length > 0 && (
        <section>
          <SectionTitle href="/vault?show=review" action="See all">Needs a value</SectionTitle>
          <ul className="divide-y divide-line">
            {review.slice(0, 3).map((item) => {
              const latest = latestValuation(item);
              return (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <ItemArt item={item} className="size-12 shrink-0 rounded-xl" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/vault/${item.id}`} className="block truncate font-medium">{item.name}</Link>
                    <p className="truncate text-sm text-muted">{latest ? `Last valued ${formatDate(latest.valuedOn)}` : "Never valued"}</p>
                  </div>
                  <ValueSheet item={item} trigger={<Button>Update</Button>} />
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <SectionTitle href="/vault" action="Open vault">Recently added</SectionTitle>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 xl:gap-x-6">
            {recent.map((item) => <ItemCard key={item.id} item={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}

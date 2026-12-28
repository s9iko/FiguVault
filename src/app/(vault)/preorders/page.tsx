"use client";

import Link from "next/link";
import { ItemArt } from "@/components/item-art";
import { ArrivedSheet, PaymentSheet } from "@/components/money-sheets";
import { EmptyState, PageHeader } from "@/components/page-header";
import { PreorderProgress } from "@/components/preorder-progress";
import { Button, ButtonLink } from "@/components/ui/button";
import { formatMonth } from "@/lib/dates";
import { itemBalance, sortPreorders, summarizePreorders } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

export default function PreordersPage() {
  const { items } = useVault();
  const open = sortPreorders(items.filter((item) => item.status === "preordered"));
  const cancelled = items.filter((item) => item.status === "cancelled");
  const { owed, paid, unpriced } = summarizePreorders(items);

  return (
    <>
      <PageHeader title="Pre-orders" />
      {open.length === 0 ? (
        <EmptyState title="Nothing on the way" body="Add a pre-order to track its deposit, balance and release month.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <section className="mb-10">
            <p className="text-soft">Still to pay</p>
            <p className="mt-1 text-5xl font-semibold tracking-tighter tabular-nums sm:text-6xl">{formatPeso(owed)}</p>
            <p className="mt-3 text-soft">
              {formatPeso(paid)} paid across {open.length} {open.length === 1 ? "pre-order" : "pre-orders"}
              {unpriced > 0 && `. ${unpriced} without a price`}
            </p>
          </section>
          <ul className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {open.map((item) => (
              <li key={item.id} className="rounded-card bg-surface p-5">
                <Link href={`/vault/${item.id}`} className="flex items-center gap-4">
                  <ItemArt item={item} className="size-16 shrink-0 rounded-xl" />
                  <div className="min-w-0">
                    <h2 className="line-clamp-2 leading-snug font-medium">{item.name}</h2>
                    <p className="mt-1 text-sm text-soft">
                      {item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}
                    </p>
                  </div>
                </Link>
                <div className="mt-5"><PreorderProgress item={item} /></div>
                <div className="mt-5 flex flex-wrap gap-3">
                  {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button className="flex-1">Record payment</Button>} />}
                  <ArrivedSheet item={item} trigger={<Button className="flex-1">Mark as arrived</Button>} />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
      {cancelled.length > 0 && (
        <details className="mt-10">
          <summary className="min-h-11 content-center text-soft">Cancelled ({cancelled.length})</summary>
          <ul className="mt-2 divide-y divide-line">
            {cancelled.map((item) => (
              <li key={item.id}><Link href={`/vault/${item.id}`} className="block py-3 hover:text-gold">{item.name}</Link></li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

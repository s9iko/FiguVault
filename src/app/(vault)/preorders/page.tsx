"use client";

import Link from "next/link";
import { ArrivedSheet, PaymentSheet } from "@/components/money-sheets";
import { EmptyState, Page, PageHeader } from "@/components/page-header";
import { PieceArt } from "@/components/piece";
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

  const past = cancelled.length > 0 && (
    <details className="mt-8">
      <summary className="min-h-11 content-center text-soft">Cancelled ({cancelled.length})</summary>
      <ul className="mt-2 divide-y divide-line">
        {cancelled.map((item) => (
          <li key={item.id}><Link href={`/vault/${item.id}`} className="block py-3 underline-offset-4 hover:underline">{item.name}</Link></li>
        ))}
      </ul>
    </details>
  );

  if (open.length === 0) {
    return (
      <Page>
        <PageHeader title="Pre-orders" />
        <EmptyState title="Nothing on the way" body="Add a pre-order to track its deposit, balance and release month.">
          <ButtonLink href="/add" variant="primary">Add item</ButtonLink>
        </EmptyState>
        {past}
      </Page>
    );
  }

  return (
    <Page>
      <div className="grid grid-cols-1 gap-x-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
        <div className="mb-10 lg:sticky lg:top-32 lg:self-start">
          <PageHeader title="Pre-orders" />
          <p className="text-soft">Still to pay</p>
          <p className="mt-1 text-5xl font-light tracking-tight tabular-nums">{formatPeso(owed)}</p>
          <p className="mt-4 text-soft tabular-nums">
            {formatPeso(paid)} paid across {open.length} {open.length === 1 ? "pre-order" : "pre-orders"}
            {unpriced > 0 && `. ${unpriced} without a price`}
          </p>
        </div>
        <div>
          <ul className="space-y-4">
            {open.map((item) => (
              <li key={item.id} className="grid grid-cols-1 rounded-[2rem] border border-line bg-surface p-2.5 sm:grid-cols-[13rem_minmax(0,1fr)]">
                <Link href={`/vault/${item.id}`} aria-hidden tabIndex={-1} className="group block">
                  <PieceArt item={item} label className="h-52 w-full rounded-[1.5rem] sm:h-full sm:min-h-64" />
                </Link>
                <div className="flex flex-col p-3 pt-5 sm:p-5">
                  <h2 className="text-xl leading-snug"><Link href={`/vault/${item.id}`} className="underline-offset-4 hover:underline">{item.name}</Link></h2>
                  <p className="mt-1 mb-6 text-sm text-soft">
                    {item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}
                  </p>
                  <div className="mt-auto"><PreorderProgress item={item} /></div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button variant="primary" className="flex-1">Record payment</Button>} />}
                    <ArrivedSheet item={item} trigger={<Button className="flex-1">Mark as arrived</Button>} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {past}
        </div>
      </div>
    </Page>
  );
}

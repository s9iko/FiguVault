"use client";

import Link from "next/link";
import { Amount } from "@/components/amount";
import { ArrivedSheet, PaymentSheet } from "@/components/money-sheets";
import { EmptyState, Page, PageHeader, SplitPage } from "@/components/page-header";
import { PieceArt } from "@/components/piece";
import { PreorderCard } from "@/components/preorder-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { itemBalance, sortPreorders, summarizePreorders } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

export default function PreordersPage() {
  const { items } = useVault();
  const open = sortPreorders(items.filter((item) => item.status === "preordered"));
  const { owed, paid, unpriced } = summarizePreorders(items);

  if (open.length === 0) {
    return (
      <Page>
        <PageHeader title="Pre-orders" />
        <EmptyState title="Nothing on the way" body="Add a pre-order to track its deposit, balance and release month.">
          <ButtonLink href="/add" variant="primary" forward>Add item</ButtonLink>
        </EmptyState>
      </Page>
    );
  }

  return (
    <SplitPage
      title="Pre-orders"
      aside={
        <>
          <p className="mt-8 text-lg text-soft">Still to pay</p>
          {unpriced === open.length ? (
            <p className="mt-2 text-4xl leading-none font-medium tracking-tight">Not known yet</p>
          ) : (
            <Amount value={owed} className="mt-1 text-5xl leading-none font-medium tracking-[-0.04em] sm:text-6xl" />
          )}
          <p className="mt-5 text-lg leading-snug text-soft">
            {formatPeso(paid)} paid across {open.length} {open.length === 1 ? "pre-order" : "pre-orders"}
            {unpriced > 0 && `. ${unpriced} without a price`}
          </p>
        </>
      }
    >
      <ul className="grid gap-3 md:grid-cols-2">
        {open.map((item) => (
          <PreorderCard
            key={item.id} item={item} href={`/vault/${item.id}`}
            art={<Link href={`/vault/${item.id}`} aria-hidden tabIndex={-1} className="group block"><PieceArt item={item} full label className="h-52 rounded-well sm:h-64" /></Link>}
          >
            <div className="mt-6 grid gap-2">
              {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button>Record payment</Button>} />}
              <ArrivedSheet item={item} trigger={<Button variant={itemBalance(item) === 0 ? "secondary" : "quiet"}>Mark as arrived</Button>} />
            </div>
          </PreorderCard>
        ))}
      </ul>
    </SplitPage>
  );
}

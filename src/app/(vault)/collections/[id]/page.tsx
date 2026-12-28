"use client";

import { useParams, useRouter } from "next/navigation";
import { ItemCard } from "@/components/item-card";
import { ConfirmSheet } from "@/components/money-sheets";
import { EmptyState, PageHeader } from "@/components/page-header";
import { Profit } from "@/components/profit";
import { Button, ButtonLink } from "@/components/ui/button";
import { summarize } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

export default function CollectionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { items, collections, removeCollection } = useVault();
  const collection = collections.find((entry) => entry.id === id);
  if (!collection) {
    return (
      <EmptyState title="This collection isn't here" body="It may have been deleted.">
        <ButtonLink href="/collections">See all collections</ButtonLink>
      </EmptyState>
    );
  }
  const members = items.filter((item) => item.collectionIds.includes(id) && item.status !== "cancelled");
  const owned = members.filter((item) => item.status === "owned");
  const coming = members.filter((item) => item.status === "preordered");
  const total = summarize(owned);
  const grid = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4 xl:gap-x-6";

  return (
    <>
      <PageHeader title={collection.name} detail={collection.description}>
        <ConfirmSheet
          trigger={<Button>Delete collection</Button>} title="Delete this collection?" action="Delete collection"
          description="The items in it stay in your vault."
          onConfirm={() => { router.push("/collections"); removeCollection(id); }}
        />
      </PageHeader>
      {members.length === 0 ? (
        <EmptyState title="Nothing in here yet" body="Open an item, choose Edit, and tick this collection.">
          <ButtonLink href="/vault">Go to your vault</ButtonLink>
        </EmptyState>
      ) : (
        <>
          <p className="mb-8 text-soft tabular-nums">
            {formatPeso(total.totalValue)} estimated value{" "}
            <Profit amount={total.compared ? total.profit : null} ratio={total.comparedCost ? total.profit / total.comparedCost : null} />
          </p>
          <div className={grid}>{owned.map((item) => <ItemCard key={item.id} item={item} morph />)}</div>
          {coming.length > 0 && (
            <section className="mt-12">
              <h2 className="mb-4 text-xl font-semibold tracking-tight">On pre-order</h2>
              <div className={grid}>{coming.map((item) => <ItemCard key={item.id} item={item} morph />)}</div>
            </section>
          )}
        </>
      )}
    </>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { ConfirmSheet } from "@/components/money-sheets";
import { EmptyState, Page, PageHeader } from "@/components/page-header";
import { PieceCard } from "@/components/piece";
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
      <Page>
      <EmptyState title="This collection isn't here" body="It may have been deleted.">
        <ButtonLink href="/collections">See all collections</ButtonLink>
      </EmptyState>
      </Page>
    );
  }
  const members = items.filter((item) => item.collectionIds.includes(id) && item.status !== "cancelled");
  const owned = members.filter((item) => item.status === "owned");
  const coming = members.filter((item) => item.status === "preordered");
  const total = summarize(owned);
  const grid = "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4 xl:gap-5";

  return (
    <Page>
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
          <div className={grid}>{owned.map((item) => <PieceCard key={item.id} item={item} morph />)}</div>
          {coming.length > 0 && (
            <section className="mt-20">
              <h2 className="title mb-6 text-[2rem]">On pre-order</h2>
              <div className={grid}>{coming.map((item) => <PieceCard key={item.id} item={item} morph />)}</div>
            </section>
          )}
        </>
      )}
    </Page>
  );
}

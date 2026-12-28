"use client";

import { CategorySlabs } from "@/components/category-slabs";
import { OverviewShowcase } from "@/components/overview-showcase";
import { EmptyState, heading, Page, PageHeader, wrap } from "@/components/page-header";
import { PieceCard } from "@/components/piece";
import { ButtonLink } from "@/components/ui/button";
import { itemValue, sortPreorders, valueByCategory } from "@/lib/finance";
import { useVault } from "@/lib/store";

export default function OverviewPage() {
  const { items, categories } = useVault();
  const upcoming = sortPreorders(items.filter((item) => item.status === "preordered")).slice(0, 3);
  const values = valueByCategory(items);
  const owned = items.filter((item) => item.status === "owned").sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  // The most valuable pieces. With nothing owned yet, show what is coming.
  const onDisplay = [...owned].sort((a, b) => (itemValue(b) ?? -1) - (itemValue(a) ?? -1)).slice(0, 6);

  if (items.length === 0) {
    return (
      <Page>
        <PageHeader title="Overview" />
        <EmptyState title="Start your vault" body="Add anything you collect and what it's worth will show up here.">
          <ButtonLink href="/add" variant="primary" forward>Add item</ButtonLink>
        </EmptyState>
      </Page>
    );
  }

  return (
    <>
      <h1 className="sr-only">Overview</h1>
      <OverviewShowcase pieces={onDisplay.length > 0 ? onDisplay : upcoming} upcoming={upcoming} />

      <div className={`${wrap} mt-24 space-y-24 lg:mt-32 lg:space-y-32`}>
        {values.length > 0 && (
          <section>
            <h2 className={`${heading} mb-8 lg:mb-12`}>Value by category</h2>
            <CategorySlabs values={values} categories={categories} limit={8} linked />
          </section>
        )}

        {owned.length > 0 && (
          <section>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 lg:mb-12">
              <h2 className={heading}>Recently added</h2>
              <ButtonLink href="/vault">Open vault</ButtonLink>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {owned.slice(0, 4).map((item) => <PieceCard key={item.id} item={item} />)}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

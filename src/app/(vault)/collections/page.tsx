"use client";

import clsx from "clsx";
import Link from "next/link";
import { useState } from "react";
import { EmptyState, Page, PageHeader } from "@/components/page-header";
import { PieceArt } from "@/components/piece";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { summarize } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";

function NewCollection() {
  const { addCollection } = useVault();
  const [error, setError] = useState<string>();
  return (
    <Sheet trigger={<Button>New collection</Button>} title="New collection">
      {(close) => (
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const name = String(data.get("name")).trim();
            if (!name) return setError("Give this collection a name.");
            addCollection(name, String(data.get("description")).trim());
            setError(undefined);
            close();
          }}
        >
          <TextField label="Name" name="name" autoFocus error={error} autoComplete="off" />
          <TextField label="Description (optional)" name="description" autoComplete="off" />
          <Button type="submit" variant="primary" className="w-full">Create collection</Button>
        </form>
      )}
    </Sheet>
  );
}

export default function CollectionsPage() {
  const { items, collections } = useVault();
  return (
    <Page>
      <PageHeader title="Collections" detail="Group items your way. One item can be in several."><NewCollection /></PageHeader>
      {collections.length === 0 ? (
        <EmptyState title="No collections yet" body="Create one, then add items to it from their edit page."><NewCollection /></EmptyState>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
          {collections.map((collection) => {
            const members = items.filter((item) => item.collectionIds.includes(collection.id) && item.status !== "cancelled");
            return (
              <li key={collection.id}>
                <Link href={`/collections/${collection.id}`} className="group relative block aspect-[4/3] rounded-[2rem] sm:aspect-[16/10]">
                  {/* One large photo, with up to two more beside it */}
                  <div className={clsx("absolute inset-0 grid grid-flow-col grid-rows-2 gap-1.5 overflow-hidden rounded-[2rem]", members.length > 2 ? "grid-cols-[1.6fr_1fr]" : "auto-cols-fr")}>
                    {members.length === 0 && <div className="case row-span-2" />}
                    {members.slice(0, 3).map((item, index) => (
                      <PieceArt
                        key={item.id} item={item}
                        className={clsx("rounded-2xl", (index === 0 || members.length === 2) && "row-span-2")}
                      />
                    ))}
                  </div>
                  <div className="smoke absolute inset-x-2.5 bottom-2.5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1 rounded-[1.5rem] px-5 py-4">
                    <div className="min-w-0">
                      <h2 className="truncate text-2xl font-light tracking-tight">{collection.name}</h2>
                      {collection.description && <p className="truncate text-sm text-soft">{collection.description}</p>}
                    </div>
                    <p className="text-sm tabular-nums">
                      {members.length} {members.length === 1 ? "item" : "items"}, {formatPeso(summarize(members).totalValue)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Page>
  );
}

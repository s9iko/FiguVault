"use client";

import Link from "next/link";
import { useState } from "react";
import { ItemArt } from "@/components/item-art";
import { EmptyState, PageHeader } from "@/components/page-header";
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
    <>
      <PageHeader title="Collections" detail="Group items your way. One item can be in several."><NewCollection /></PageHeader>
      {collections.length === 0 ? (
        <EmptyState title="No collections yet" body="Create one, then add items to it from their edit page."><NewCollection /></EmptyState>
      ) : (
        <ul className="grid gap-x-6 gap-y-9 sm:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => {
            const members = items.filter((item) => item.collectionIds.includes(collection.id) && item.status !== "cancelled");
            return (
              <li key={collection.id}>
                <Link href={`/collections/${collection.id}`} className="group block rounded-card">
                  <div className="grid h-44 grid-flow-col auto-cols-fr gap-0.5 overflow-hidden rounded-card transition duration-300 group-hover:brightness-115">
                    {members.length === 0 ? <div className="vitrine" /> : members.slice(0, 3).map((item) => <ItemArt key={item.id} item={item} />)}
                  </div>
                  <h2 className="mt-4 text-lg font-semibold tracking-tight">{collection.name}</h2>
                  <p className="mt-0.5 text-sm text-muted tabular-nums">
                    {members.length} {members.length === 1 ? "item" : "items"}, {formatPeso(summarize(members).totalValue)}
                  </p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

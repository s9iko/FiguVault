"use client";

import clsx from "clsx";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState, ViewTransition } from "react";
import { Amount } from "@/components/amount";
import { ItemMissing } from "@/components/item-missing";
import { ArrivedSheet, ConfirmSheet, PaymentSheet, ValueSheet } from "@/components/money-sheets";
import { FactList, Page } from "@/components/page-header";
import { PieceArt } from "@/components/piece";
import { PreorderProgress } from "@/components/preorder-progress";
import { Button, IconButton } from "@/components/ui/button";
import { FormError } from "@/components/ui/field";
import { getCategory } from "@/lib/categories";
import { formatDate, formatMonth } from "@/lib/dates";
import { itemBalance, latestValuation } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";
import { useSave } from "@/lib/use-save";
import { deleteItem, duplicateItem } from "../../actions";

function ValuePanel({ item }: { item: Item }) {
  const latest = latestValuation(item);
  return (
    <section className="lit rounded-box p-6 sm:p-8">
      <h2>Estimated value</h2>
      {latest ? (
        <Amount value={latest.amount} className="mt-3 text-6xl leading-none font-medium tracking-[-0.04em] sm:text-7xl" />
      ) : (
        <p className="mt-3 text-4xl leading-none font-medium tracking-tight">Not valued yet</p>
      )}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-line pt-5">
        <p className="text-soft">{item.price === null ? "Price paid not recorded" : `You paid ${formatPeso(item.price)}`}</p>
        <ValueSheet item={item} trigger={<Button variant="ink">{latest ? "Update value" : "Add a value"}</Button>} />
      </div>
    </section>
  );
}

function PreorderPanel({ item }: { item: Item }) {
  return (
    <section className="slab rounded-box p-6 sm:p-8">
      <h2 className="mb-3 text-soft">Pre-order{item.expectedRelease && `, expected ${formatMonth(item.expectedRelease)}`}</h2>
      <PreorderProgress item={item} large />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <ArrivedSheet item={item} trigger={<Button variant="primary">Mark as arrived</Button>} />
        {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button>Record payment</Button>} />}
      </div>
    </section>
  );
}

const subheading = "mb-4 text-2xl font-medium tracking-tight";

function ItemDetail({ item }: { item: Item }) {
  const { categories } = useVault();
  const copying = useSave();
  const router = useRouter();
  const [picked, setPhoto] = useState<string>();
  const photo = picked && item.photos.includes(picked) ? picked : item.photos[0];
  const category = getCategory(item.categoryId, categories);
  const history = [...item.valuations].sort((a, b) => b.valuedOn.localeCompare(a.valuedOn));

  return (
    <Page>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
      <div className="front-card rounded-box p-2 lg:sticky lg:top-28 lg:flex lg:h-[calc(100dvh-9rem)] lg:min-h-[28rem] lg:flex-col lg:self-start">
        <ViewTransition name={`item-${item.id}`} share="morph" default="none">
          <PieceArt item={item} photo={photo} full label className="aspect-square w-full rounded-well lg:aspect-auto lg:min-h-0 lg:flex-1" />
        </ViewTransition>
        <div className="flex items-center justify-between gap-3 px-2 pt-4 pb-3">
          <div className="flex min-w-0 gap-2 overflow-x-auto p-1">
            {item.photos.length > 1 && item.photos.map((entry, index) => (
              <button
                key={entry} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={entry === photo} onClick={() => setPhoto(entry)}
                className={clsx("size-11 shrink-0 rounded-lg transition-opacity", entry === photo ? "ring-2 ring-ivory" : "opacity-60 hover:opacity-100")}
              >
                <PieceArt item={item} photo={entry} className="size-full rounded-lg" />
              </button>
            ))}
          </div>
          <div className="flex shrink-0 gap-2">
            <IconButton label="Edit" onClick={() => router.push(`/vault/${item.id}/edit`)}><Pencil size={18} strokeWidth={1.75} /></IconButton>
            <IconButton label="Duplicate" disabled={copying.pending} onClick={() => copying.save(() => duplicateItem(item.id), (id) => router.push(`/vault/${id}`))}><Copy size={18} strokeWidth={1.75} /></IconButton>
            <ConfirmSheet
              trigger={<IconButton label="Delete"><Trash2 size={18} strokeWidth={1.75} /></IconButton>}
              title="Delete this item?" action="Delete item"
              description={`${item.name}, its photos and its value history will be removed. This can't be undone.`}
              confirm={() => deleteItem(item.id)}
              onConfirmed={() => {
                router.push(item.status === "owned" ? "/vault" : "/preorders");
                router.refresh();
              }}
            />
          </div>
        </div>
        <FormError>{copying.error}</FormError>
      </div>

      <div className="space-y-8">
        <header>
          <h1 className="headline text-[2.75rem] wrap-break-word sm:text-6xl">{item.name}</h1>
          <p className="mt-5 text-lg text-soft">{[item.maker, item.series].filter(Boolean).join(", ") || category.name}</p>
        </header>

        {item.status === "owned" && <ValuePanel item={item} />}
        {item.status === "preordered" && <PreorderPanel item={item} />}
        <section>
          <h2 className={subheading}>Details</h2>
          <FactList rows={[
            ["Category", category.name],
            ...category.fields.map((field) => {
              const value = item.attributes[field.key];
              return [field.label, value && field.unit ? `${value} ${field.unit}` : value] as const;
            }),
            ["Condition", item.condition],
            [item.status === "owned" ? "Bought on" : "Ordered on", item.purchaseDate && formatDate(item.purchaseDate)],
          ]}
          />
        </section>
        {history.length > 1 && (
          <section>
            <h2 className={subheading}>Earlier values</h2>
            <FactList rows={history.slice(1).map((entry) => [formatDate(entry.valuedOn), formatPeso(entry.amount)] as const)} />
          </section>
        )}

        {item.notes && (
          <section>
            <h2 className={subheading}>Notes</h2>
            <p className="whitespace-pre-wrap border-t border-line pt-4 text-lg leading-snug text-soft">{item.notes}</p>
          </section>
        )}
      </div>
    </div>
    </Page>
  );
}

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const item = useVault().items.find((entry) => entry.id === id);
  return item ? <ItemDetail key={item.id} item={item} /> : <ItemMissing />;
}

"use client";

import clsx from "clsx";
import { Copy, Pencil, Star, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState, ViewTransition } from "react";
import { ItemArt } from "@/components/item-art";
import { ItemMissing } from "@/components/item-missing";
import { ArrivedSheet, ConfirmSheet, PaymentSheet, ValueSheet } from "@/components/money-sheets";
import { PreorderProgress } from "@/components/preorder-progress";
import { Profit } from "@/components/profit";
import { Button, IconButton } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { formatDate, formatMonth, today } from "@/lib/dates";
import { itemBalance, itemCost, itemProfit, itemReturn, latestValuation, needsReview } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";

function Facts({ title, rows }: { title: string; rows: [label: string, value: string | null | undefined][] }) {
  const filled = rows.filter(([, value]) => value);
  if (filled.length === 0) return null;
  return (
    <section className="border-t border-line pt-6">
      <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        {filled.map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="mt-0.5 break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function ValuePanel({ item }: { item: Item }) {
  const latest = latestValuation(item);
  const cost = itemCost(item);
  const balance = itemBalance(item);
  return (
    <section className="rounded-card bg-surface p-6">
      <p className="text-sm text-soft">Estimated value</p>
      <p className="mt-1 text-4xl font-semibold tracking-tight tabular-nums">{latest ? formatPeso(latest.amount) : "Not valued yet"}</p>
      <p className="mt-2 text-[0.9375rem]">
        <Profit amount={itemProfit(item)} ratio={itemReturn(item)} />
        <span className="text-soft">
          {itemProfit(item) !== null && " on "}
          {cost === null ? "Cost not recorded" : `${formatPeso(cost)} cost`}
        </span>
      </p>
      {latest && needsReview(item, today()) && (
        <p className="mt-3 text-sm text-gold">Last valued {formatDate(latest.valuedOn)}. Worth another look.</p>
      )}
      {item.arrivedOn && balance !== null && balance > 0 && (
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
          <p className="text-sm text-soft">{formatPeso(balance)} balance still unpaid</p>
          <PaymentSheet item={item} trigger={<Button>Record payment</Button>} />
        </div>
      )}
      <ValueSheet item={item} trigger={<Button variant="primary" className="mt-5 w-full">Update value</Button>} />
    </section>
  );
}

function PreorderPanel({ item }: { item: Item }) {
  const { cancelPreorder } = useVault();
  return (
    <section className="rounded-card bg-surface p-6">
      <p className="mb-1 text-sm text-soft">
        Pre-order{item.expectedRelease && `, expected ${formatMonth(item.expectedRelease)}`}
      </p>
      <PreorderProgress item={item} large />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <ArrivedSheet item={item} trigger={<Button variant="primary">Mark as arrived</Button>} />
        {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button>Record payment</Button>} />}
      </div>
      <ConfirmSheet
        trigger={<Button variant="quiet" className="mt-3 w-full">Cancel pre-order</Button>}
        title="Cancel this pre-order?" action="Cancel pre-order" onConfirm={() => cancelPreorder(item.id)}
        description="It stays in your records but no longer counts toward what you owe. You can restore it later."
      />
    </section>
  );
}

function ItemDetail({ item }: { item: Item }) {
  const vault = useVault();
  const router = useRouter();
  const [photo, setPhoto] = useState(item.photos[0]);
  const category = getCategory(item.categoryId);
  const names = vault.collections.filter(({ id }) => item.collectionIds.includes(id));

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-12">
      <div className="lg:sticky lg:top-12 lg:self-start">
        <ViewTransition name={`item-${item.id}`} share="morph" default="none">
          <ItemArt item={item} photo={photo} className="aspect-square rounded-card lg:aspect-[4/5] lg:max-h-[80dvh] lg:w-full" />
        </ViewTransition>
        {item.photos.length > 1 && (
          <div className="mt-3 flex gap-3 overflow-x-auto p-0.5">
            {item.photos.map((entry, index) => (
              <button
                key={entry} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={entry === photo} onClick={() => setPhoto(entry)}
                className={clsx("size-16 shrink-0 overflow-hidden rounded-xl transition-opacity", entry === photo ? "ring-2 ring-gold" : "opacity-60 hover:opacity-100")}
              >
                <ItemArt item={item} photo={entry} className="size-full" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-7">
        <header>
          <h1 className="text-3xl leading-tight font-semibold tracking-tight">{item.name}</h1>
          <p className="mt-2 text-soft">{[item.productLine, item.manufacturer, item.series].filter(Boolean).join(", ") || category.name}</p>
          <div className="mt-5 flex gap-2">
            <IconButton label={item.isFavorite ? "Remove from favorites" : "Add to favorites"} aria-pressed={item.isFavorite} onClick={() => vault.toggleFavorite(item.id)}>
              <Star size={18} className={clsx(item.isFavorite && "fill-gold text-gold")} />
            </IconButton>
            <IconButton label="Edit" onClick={() => router.push(`/vault/${item.id}/edit`)}><Pencil size={18} /></IconButton>
            <IconButton label="Duplicate" onClick={() => router.push(`/vault/${vault.duplicateItem(item)}`)}><Copy size={18} /></IconButton>
            <ConfirmSheet
              trigger={<IconButton label="Delete"><Trash2 size={18} /></IconButton>}
              title="Delete this item?" action="Delete item"
              description={`${item.name}, its photos and its value history will be removed. This can't be undone.`}
              onConfirm={() => {
                router.push(item.status === "owned" ? "/vault" : "/preorders");
                vault.removeItem(item.id);
              }}
            />
          </div>
        </header>

        {item.status === "owned" && <ValuePanel item={item} />}
        {item.status === "preordered" && <PreorderPanel item={item} />}
        {item.status === "cancelled" && (
          <section className="rounded-card bg-surface p-6">
            <h2 className="text-lg font-semibold">Pre-order cancelled</h2>
            <p className="mt-1 text-soft">{formatPeso(item.paid)} had been paid.</p>
            <Button className="mt-5" onClick={() => vault.restorePreorder(item.id)}>Restore pre-order</Button>
          </section>
        )}

        <Facts
          title="Details"
          rows={[
            ["Category", category.name], ["Character", item.character],
            ...category.fields.map((field): [string, string] => {
              const value = item.attributes[field.key];
              return [field.label, value && field.unit ? `${value} ${field.unit}` : value];
            }),
            ["Condition", item.condition], ["Box", item.boxCondition], ["Kept in", item.location],
          ]}
        />
        <Facts
          title="Purchase"
          rows={[
            ["Price", item.price === null ? null : formatPeso(item.price)],
            ["Shipping", item.shipping ? formatPeso(item.shipping) : null],
            ["Fees and customs", item.fees ? formatPeso(item.fees) : null],
            [item.status === "owned" ? "Bought on" : "Ordered on", item.purchaseDate && formatDate(item.purchaseDate)],
            ["Arrived on", item.arrivedOn && formatDate(item.arrivedOn)], ["Seller", item.purchasedFrom],
          ]}
        />

        {item.valuations.length > 0 && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-2 text-lg font-semibold tracking-tight">Value history</h2>
            <ul>
              {[...item.valuations].reverse().sort((a, b) => b.valuedOn.localeCompare(a.valuedOn)).map((entry) => (
                <li key={entry.id} className="flex items-center gap-3">
                  <span className="flex-1 text-soft">{formatDate(entry.valuedOn)}</span>
                  <span className="tabular-nums">{formatPeso(entry.amount)}</span>
                  <ConfirmSheet
                    trigger={<IconButton label={`Remove value from ${formatDate(entry.valuedOn)}`} className="-mr-3 bg-transparent text-soft"><X size={16} /></IconButton>}
                    title="Remove this value?" action="Remove value"
                    description={`${formatPeso(entry.amount)} from ${formatDate(entry.valuedOn)} will be removed from the history.`}
                    onConfirm={() => vault.removeValuation(item.id, entry.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {names.length > 0 && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-4 text-lg font-semibold tracking-tight">Collections</h2>
            <div className="flex flex-wrap gap-2">
              {names.map(({ id, name }) => (
                <Link key={id} href={`/collections/${id}`} className="rounded-full bg-surface px-4 py-2.5 text-sm transition-colors hover:bg-elevated">{name}</Link>
              ))}
            </div>
          </section>
        )}
        {item.notes && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-2 text-lg font-semibold tracking-tight">Notes</h2>
            <p className="whitespace-pre-wrap text-ivory/80">{item.notes}</p>
          </section>
        )}
      </div>
    </div>
  );
}

export default function ItemPage() {
  const { id } = useParams<{ id: string }>();
  const item = useVault().items.find((entry) => entry.id === id);
  return item ? <ItemDetail key={item.id} item={item} /> : <ItemMissing />;
}

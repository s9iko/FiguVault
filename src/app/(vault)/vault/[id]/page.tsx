"use client";

import clsx from "clsx";
import { Copy, Pencil, Trash2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState, ViewTransition } from "react";
import { ItemMissing } from "@/components/item-missing";
import { ArrivedSheet, ConfirmSheet, PaymentSheet, ValueSheet } from "@/components/money-sheets";
import { Page } from "@/components/page-header";
import { PieceArt } from "@/components/piece";
import { PreorderProgress } from "@/components/preorder-progress";
import { Button, IconButton } from "@/components/ui/button";
import { getCategory } from "@/lib/categories";
import { formatDate, formatMonth } from "@/lib/dates";
import { itemBalance, latestValuation } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Item } from "@/lib/types";

function Facts({ title, rows }: { title: string; rows: [label: string, value: string | null | undefined][] }) {
  const filled = rows.filter(([, value]) => value);
  if (filled.length === 0) return null;
  return (
    <section className="border-t border-line pt-6">
      <h2 className="mb-4 text-xl font-light tracking-tight">{title}</h2>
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
  return (
    <section className="stage-light rounded-[2rem] p-6 sm:p-7">
      <p className="text-sm text-soft">Estimated value</p>
      <p className="mt-1 text-5xl font-light tracking-tight tabular-nums">{latest ? formatPeso(latest.amount) : "Not valued yet"}</p>
      <p className="mt-2 text-[0.9375rem] text-soft">{item.price === null ? "Price paid not recorded" : `You paid ${formatPeso(item.price)}`}</p>
      <ValueSheet item={item} trigger={<Button variant="primary" className="mt-5 w-full">{latest ? "Update value" : "Add a value"}</Button>} />
    </section>
  );
}

function PreorderPanel({ item }: { item: Item }) {
  return (
    <section className="stage-light rounded-[2rem] p-6 sm:p-7">
      <p className="mb-1 text-sm text-soft">
        Pre-order{item.expectedRelease && `, expected ${formatMonth(item.expectedRelease)}`}
      </p>
      <PreorderProgress item={item} large />
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <ArrivedSheet item={item} trigger={<Button variant="primary">Mark as arrived</Button>} />
        {itemBalance(item) !== 0 && <PaymentSheet item={item} trigger={<Button>Record payment</Button>} />}
      </div>
    </section>
  );
}

const dock = "bg-transparent hover:bg-white/15";

function ItemDetail({ item }: { item: Item }) {
  const vault = useVault();
  const router = useRouter();
  const [photo, setPhoto] = useState(item.photos[0]);
  const category = getCategory(item.categoryId, vault.categories);
  const history = [...item.valuations].sort((a, b) => b.valuedOn.localeCompare(a.valuedOn));

  return (
    <Page>
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="relative">
          <ViewTransition name={`item-${item.id}`} share="morph" default="none">
            <PieceArt item={item} photo={photo} label className="aspect-[4/5] w-full rounded-[2rem] sm:aspect-square sm:rounded-[2.5rem] lg:aspect-auto lg:h-[calc(100dvh-10rem)] lg:min-h-[28rem]" />
          </ViewTransition>
          <div className="smoke absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1 rounded-full p-1.5">
            <IconButton className={dock} label="Edit" onClick={() => router.push(`/vault/${item.id}/edit`)}><Pencil size={18} strokeWidth={1.5} /></IconButton>
            <IconButton className={dock} label="Duplicate" onClick={() => router.push(`/vault/${vault.duplicateItem(item)}`)}><Copy size={18} strokeWidth={1.5} /></IconButton>
            <ConfirmSheet
              trigger={<IconButton className={dock} label="Delete"><Trash2 size={18} strokeWidth={1.5} /></IconButton>}
              title="Delete this item?" action="Delete item"
              description={`${item.name}, its photos and its value history will be removed. This can't be undone.`}
              onConfirm={() => {
                router.push(item.status === "owned" ? "/vault" : "/preorders");
                vault.removeItem(item.id);
              }}
            />
          </div>
        </div>
        {item.photos.length > 1 && (
          <div className="mt-3 flex gap-2 overflow-x-auto p-1">
            {item.photos.map((entry, index) => (
              <button
                key={entry} type="button" aria-label={`Show photo ${index + 1}`} aria-pressed={entry === photo} onClick={() => setPhoto(entry)}
                className={clsx("size-16 shrink-0 rounded-2xl transition-opacity", entry === photo ? "ring-2 ring-ivory" : "opacity-60 hover:opacity-100")}
              >
                <PieceArt item={item} photo={entry} className="size-full rounded-2xl" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-8">
        <header>
          <h1 className="title text-4xl wrap-break-word sm:text-5xl xl:text-6xl">{item.name}</h1>
          <p className="mt-4 text-soft">{[item.maker, item.series].filter(Boolean).join(", ") || category.name}</p>
        </header>

        {item.status === "owned" && <ValuePanel item={item} />}
        {item.status === "preordered" && <PreorderPanel item={item} />}
        <Facts
          title="Details"
          rows={[
            ["Category", category.name],
            ...category.fields.map((field): [string, string] => {
              const value = item.attributes[field.key];
              return [field.label, value && field.unit ? `${value} ${field.unit}` : value];
            }),
            ["Condition", item.condition],
            [item.status === "owned" ? "Bought on" : "Ordered on", item.purchaseDate && formatDate(item.purchaseDate)],
          ]}
        />
        {history.length > 1 && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-2 text-xl font-light tracking-tight">Earlier values</h2>
            <ul>
              {history.slice(1).map((entry) => (
                <li key={entry.id} className="flex min-h-11 items-center justify-between gap-3">
                  <span className="text-soft">{formatDate(entry.valuedOn)}</span>
                  <span className="tabular-nums">{formatPeso(entry.amount)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {item.notes && (
          <section className="border-t border-line pt-6">
            <h2 className="mb-2 text-xl font-light tracking-tight">Notes</h2>
            <p className="whitespace-pre-wrap text-ivory/80">{item.notes}</p>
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

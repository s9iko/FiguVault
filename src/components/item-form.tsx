"use client";

import clsx from "clsx";
import { ChevronDown, ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import {
  boxConditions, categories, conditions, getCategory, lineSuggestions, manufacturerSuggestions, type FieldDefinition,
} from "@/lib/categories";
import { parsePeso, toInput } from "@/lib/money";
import { useVault, type ItemDraft } from "@/lib/store";
import type { Centavos, Item } from "@/lib/types";
import { Button } from "./ui/button";
import { MoneyField, SelectField, TextArea, TextField } from "./ui/field";

const MAX_PHOTOS = 6;
const moneyFields = ["price", "shipping", "fees", "paid", "value"] as const;
const toOptions = (values: string[]) => values.map((value) => ({ value, label: value }));

function AttributeField({ field, value }: { field: FieldDefinition; value?: string }) {
  const shared = { name: `attribute:${field.key}`, defaultValue: value ?? "" };
  const label = field.unit ? `${field.label} (${field.unit})` : field.label;
  if (field.type === "yesno") return <SelectField label={label} options={toOptions(["Yes", "No"])} placeholder="Not set" {...shared} />;
  if (field.type === "choice") return <SelectField label={label} options={toOptions(field.options ?? [])} placeholder="Not set" {...shared} />;
  return <TextField label={label} type={field.type === "number" ? "number" : "text"} min={0} step="any" {...shared} />;
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-7">
      <legend className="float-left mb-5 text-2xl font-light tracking-tight">{title}</legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function ItemForm({
  item, submitLabel, onSubmit,
}: { item?: Item; submitLabel: string; onSubmit: (draft: ItemDraft, value: Centavos | null) => void }) {
  const { items, collections } = useVault();
  const form = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState(item?.status ?? "owned");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0].id);
  const [photos, setPhotos] = useState(item?.photos ?? []);
  const [showDetails, setShowDetails] = useState(item !== undefined);
  const [showExtras, setShowExtras] = useState(Boolean(item?.shipping || item?.fees));
  const [errors, setErrors] = useState<Record<string, string>>({});

  const category = getCategory(categoryId);
  const isPreorder = status === "preordered";
  const suggest = (key: "manufacturer" | "productLine" | "series" | "location", extra: string[] = []) =>
    [...new Set([...items.map((entry) => entry[key]).filter(Boolean), ...extra])].sort();

  function addPhotos(files: FileList | null) {
    const images = [...(files ?? [])].filter((file) => file.type.startsWith("image/"));
    setPhotos((all) => [...all, ...images.map((file) => URL.createObjectURL(file))].slice(0, MAX_PHOTOS));
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const found: Record<string, string> = {};
    if (!text("name")) found.name = "Give this item a name.";

    const money = {} as Record<(typeof moneyFields)[number], Centavos | null>;
    for (const key of moneyFields) {
      const amount = parsePeso(text(key));
      if (amount === undefined) found[key] = "Enter an amount in pesos, such as 4,850.";
      money[key] = amount ?? null;
    }
    const cost = money.price === null ? null : money.price + (money.shipping ?? 0) + (money.fees ?? 0);
    if (isPreorder && cost !== null && (money.paid ?? 0) > cost) found.paid = "This is more than the full price.";

    setErrors(found);
    if (Object.keys(found).length > 0) {
      if (found.value) setShowDetails(true);
      if (found.shipping || found.fees) setShowExtras(true);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus());
      return;
    }

    // Fields from a previous category are kept, just not shown
    const attributes = { ...item?.attributes };
    for (const field of category.fields) attributes[field.key] = text(`attribute:${field.key}`);

    onSubmit(
      {
        status, categoryId, photos, attributes,
        name: text("name"), character: text("character"), series: text("series"),
        manufacturer: text("manufacturer"), productLine: text("productLine"),
        condition: text("condition"), boxCondition: text("boxCondition"),
        isFavorite: item?.isFavorite ?? false, location: text("location"), notes: text("notes"),
        purchaseDate: text("purchaseDate") || null, purchasedFrom: text("purchasedFrom"),
        price: money.price, shipping: money.shipping, fees: money.fees,
        paid: isPreorder ? (money.paid ?? 0) : (item?.paid ?? 0),
        balanceDueOn: isPreorder ? text("balanceDueOn") || null : (item?.balanceDueOn ?? null),
        expectedRelease: isPreorder ? text("expectedRelease") || null : (item?.expectedRelease ?? null),
        collectionIds: data.getAll("collection").map(String),
      },
      money.value,
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-[20rem_minmax(0,44rem)] lg:gap-16">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <p className="mb-2 text-sm text-ivory/80">Photos</p>
        <div className="grid grid-cols-3 gap-2">
          {photos.map((photo, index) => (
            <div key={photo} className={clsx("relative overflow-hidden", index === 0 ? "col-span-3 aspect-[4/5] max-lg:aspect-square rounded-[2rem]" : "aspect-square rounded-2xl")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={index === 0 ? "Cover photo" : `Photo ${index + 1}`} className="size-full object-cover" />
              <button
                type="button" aria-label={`Remove photo ${index + 1}`}
                onClick={() => setPhotos((all) => all.filter((entry) => entry !== photo))}
                className={clsx("smoke absolute grid place-items-center rounded-full", index === 0 ? "top-3 right-3 size-11" : "top-1 right-1 size-9")}
              >
                <X size={15} />
              </button>
              {index === 0 ? (
                <span className="smoke absolute bottom-3 left-3 rounded-full px-4 py-1.5 text-sm">Cover</span>
              ) : (
                <button
                  type="button" onClick={() => setPhotos((all) => [photo, ...all.filter((entry) => entry !== photo)])}
                  className="smoke absolute inset-x-1 bottom-1 rounded-full py-1.5 text-center text-xs"
                >
                  Set as cover
                </button>
              )}
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label
              className={clsx(
                "case grid cursor-pointer place-items-center content-center gap-2 border border-line text-sm transition-colors hover:border-white/35 has-focus-visible:outline-2 has-focus-visible:outline-ivory",
                photos.length === 0 ? "col-span-3 h-40 rounded-[2rem] lg:aspect-[4/5] lg:h-auto" : "aspect-square rounded-2xl",
              )}
            >
              <ImagePlus size={24} strokeWidth={1.25} />
              Add photos
              <input
                type="file" accept="image/*" multiple className="sr-only"
                onChange={(event) => { addPhotos(event.target.files); event.target.value = ""; }}
              />
            </label>
          )}
        </div>
      </div>

      <div className="space-y-8">
      {!item && (
        <div role="radiogroup" aria-label="Status" className="grid max-w-sm grid-cols-2 rounded-full bg-surface p-1">
          {([["owned", "I own it"], ["preordered", "Pre-order"]] as const).map(([value, label]) => (
            <label
              key={value}
              className={clsx(
                "grid h-10 cursor-pointer place-items-center rounded-full text-[0.9375rem] font-medium transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-ivory",
                status === value ? "bg-ivory text-obsidian" : "text-soft",
              )}
            >
              <input type="radio" name="status" value={value} checked={status === value} onChange={() => setStatus(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" name="name" defaultValue={item?.name} error={errors.name} placeholder="Kamen Rider Black RX" autoComplete="off" className="sm:col-span-2" />
        <SelectField
          label="Category" name="category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}
          options={categories.map(({ id, name }) => ({ value: id, label: name }))}
        />
        <MoneyField label={isPreorder ? "Full price" : "Price paid"} name="price" defaultValue={toInput(item?.price ?? null)} error={errors.price} placeholder="0" />
        {isPreorder && (
          <>
            <MoneyField label="Paid so far" name="paid" defaultValue={toInput(item?.paid || null)} error={errors.paid} placeholder="0" />
            <TextField label="Balance due" name="balanceDueOn" type="date" defaultValue={item?.balanceDueOn ?? ""} />
            <TextField label="Expected release" name="expectedRelease" type="month" placeholder="YYYY-MM" defaultValue={item?.expectedRelease ?? ""} />
          </>
        )}
        <div className={clsx("grid gap-5 sm:col-span-2 sm:grid-cols-2", !showExtras && "hidden")}>
          <MoneyField label="Shipping" name="shipping" defaultValue={toInput(item?.shipping ?? null)} error={errors.shipping} />
          <MoneyField label="Fees and customs" name="fees" defaultValue={toInput(item?.fees ?? null)} error={errors.fees} />
        </div>
        {!showExtras && (
          <button type="button" onClick={() => setShowExtras(true)} className="min-h-11 justify-self-start text-[0.9375rem] underline underline-offset-4 sm:col-span-2">
            Add shipping or fees
          </button>
        )}
      </div>

      {!showDetails && (
        <div><Button variant="quiet" className="-ml-5" onClick={() => setShowDetails(true)}>More details<ChevronDown size={18} /></Button></div>
      )}
      <div className={clsx("space-y-8", !showDetails && "hidden")}>
        <Group title="About">
          <TextField label="Manufacturer" name="manufacturer" list="manufacturers" defaultValue={item?.manufacturer} />
          <TextField label="Product line" name="productLine" list="lines" defaultValue={item?.productLine} placeholder="S.H.Figuarts, MAFEX" />
          <TextField label="Series" name="series" list="series" defaultValue={item?.series} />
          <TextField label="Character" name="character" defaultValue={item?.character} />
          {([
            ["manufacturers", suggest("manufacturer", manufacturerSuggestions)],
            ["lines", suggest("productLine", lineSuggestions)],
            ["series", suggest("series")],
            ["locations", suggest("location")],
          ] as const).map(([id, values]) => (
            <datalist key={id} id={id}>{values.map((value) => <option key={value} value={value} />)}</datalist>
          ))}
        </Group>

        {category.fields.length > 0 && (
          <Group key={category.id} title={`${category.name} details`}>
            {category.fields.map((field) => <AttributeField key={field.key} field={field} value={item?.attributes[field.key]} />)}
          </Group>
        )}

        <Group title="Condition and purchase">
          <SelectField label="Condition" name="condition" options={toOptions(conditions)} placeholder="Not set" defaultValue={item?.condition} />
          <SelectField label="Box" name="boxCondition" options={toOptions(boxConditions)} placeholder="Not set" defaultValue={item?.boxCondition} />
          <TextField label={isPreorder ? "Ordered on" : "Bought on"} name="purchaseDate" type="date" defaultValue={item?.purchaseDate ?? ""} />
          <TextField label="Seller" name="purchasedFrom" defaultValue={item?.purchasedFrom} />
          {!item && !isPreorder && <MoneyField label="Estimated value now" name="value" error={errors.value} hint="You can add or update this any time." />}
        </Group>

        <Group title="Organize">
          <TextField label="Where it is kept" name="location" list="locations" defaultValue={item?.location} className="sm:col-span-2" />
          {collections.length > 0 && (
            <div className="sm:col-span-2">
              <p className="mb-2 text-sm text-ivory/80">Collections</p>
              <div className="flex flex-wrap gap-2">
                {collections.map((collection) => (
                  <label key={collection.id} className="cursor-pointer rounded-full border border-line px-4 py-2.5 text-sm text-soft transition-colors has-checked:border-ivory has-checked:text-ivory has-focus-visible:outline-2 has-focus-visible:outline-ivory">
                    <input type="checkbox" name="collection" value={collection.id} defaultChecked={item?.collectionIds.includes(collection.id)} className="sr-only" />
                    {collection.name}
                  </label>
                ))}
              </div>
            </div>
          )}
          <TextArea label="Notes" name="notes" defaultValue={item?.notes} className="sm:col-span-2" />
        </Group>
      </div>

      <Button type="submit" variant="primary" className="w-full sm:w-auto sm:px-10">{submitLabel}</Button>
      </div>
    </form>
  );
}

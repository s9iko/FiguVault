"use client";

import clsx from "clsx";
import { ChevronDown, ImagePlus, X } from "lucide-react";
import { useRef, useState } from "react";
import { conditions, getCategory, type FieldDefinition } from "@/lib/categories";
import { parsePeso, toInput } from "@/lib/money";
import { useVault } from "@/lib/store";
import type { Centavos, Item } from "@/lib/types";
import { useSave } from "@/lib/use-save";
import type { ItemDraft, Saved } from "@/lib/vault-rows";
import { CategorySheet } from "./category-sheet";
import { Button, IconButton } from "./ui/button";
import { FormError, MoneyField, SelectField, TextArea, TextField } from "./ui/field";

const MAX_PHOTOS = 6;
/** Photo storage arrives with M3 */
const canSavePhotos = false;
const moneyFields = ["price", "paid", "value"] as const;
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
      <legend className="float-left mb-5 text-2xl font-medium tracking-tight">{title}</legend>
      <div className="clear-both grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function ItemForm({
  item, submitLabel, save, onSaved,
}: {
  item?: Item;
  submitLabel: string;
  save: (draft: ItemDraft, value: Centavos | null) => Promise<Saved>;
  onSaved: (id: string) => void;
}) {
  const { items, categories } = useVault();
  const form = useRef<HTMLFormElement>(null);
  const saving = useSave();
  const [status, setStatus] = useState(item?.status ?? "owned");
  // A new item starts with the category of the last one added
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? items[0]?.categoryId ?? "");
  const [photos, setPhotos] = useState(item?.photos ?? []);
  const [showDetails, setShowDetails] = useState(item !== undefined);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const category = getCategory(categoryId, categories);
  const isPreorder = status === "preordered";
  const suggest = (key: "maker" | "series") => [...new Set(items.map((entry) => entry[key]).filter(Boolean))].sort();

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
    if (!categoryId) found.category = "Choose a category, or add your own.";

    const money = {} as Record<(typeof moneyFields)[number], Centavos | null>;
    for (const key of moneyFields) {
      const amount = parsePeso(text(key));
      if (amount === undefined) found[key] = "Enter an amount in pesos, such as 4,850.";
      money[key] = amount ?? null;
    }
    if (isPreorder && money.price !== null && (money.paid ?? 0) > money.price) found.paid = "This is more than the full price.";

    setErrors(found);
    if (Object.keys(found).length > 0) {
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus());
      return;
    }

    // Fields from a previous category are kept, just not shown
    const attributes = { ...item?.attributes };
    for (const field of category.fields) attributes[field.key] = text(`attribute:${field.key}`);

    const draft: ItemDraft = {
      status, categoryId, attributes,
      name: text("name"), maker: text("maker"), series: text("series"),
      condition: text("condition"), notes: text("notes"),
      purchaseDate: text("purchaseDate") || null, price: money.price,
      paid: isPreorder ? (money.paid ?? 0) : (item?.paid ?? 0),
      balanceDueOn: isPreorder ? text("balanceDueOn") || null : (item?.balanceDueOn ?? null),
      expectedRelease: isPreorder ? text("expectedRelease") || null : (item?.expectedRelease ?? null),
    };
    saving.save(() => save(draft, money.value), onSaved);
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid grid-cols-1 gap-8 lg:grid-cols-[22rem_minmax(0,44rem)] lg:gap-16">
      <div className="lg:sticky lg:top-32 lg:self-start">
        <div role="group" aria-label="Photos" className="front-card grid grid-cols-3 gap-2 rounded-box p-2">
          {photos.map((photo, index) => (
            <div key={photo} className={clsx("relative overflow-hidden", index === 0 ? "col-span-3 aspect-[4/5] rounded-well max-lg:aspect-square" : "aspect-square rounded-lg")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo} alt={index === 0 ? "Cover photo" : `Photo ${index + 1}`} className="size-full object-cover" />
              <IconButton
                label={`Remove photo ${index + 1}`} onClick={() => setPhotos((all) => all.filter((entry) => entry !== photo))}
                className={clsx("absolute! top-1.5 right-1.5", index > 0 && "size-9!")}
              >
                <X size={16} strokeWidth={1.75} />
              </IconButton>
              {index === 0 ? (
                <span className="slab absolute bottom-3 left-3 rounded-lg px-3 py-1.5 text-sm">Cover</span>
              ) : (
                <button
                  type="button" onClick={() => setPhotos((all) => [photo, ...all.filter((entry) => entry !== photo)])}
                  className="slab absolute inset-x-1 bottom-1 rounded-md py-1.5 text-center text-xs"
                >
                  Set as cover
                </button>
              )}
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <label
              className={clsx(
                "well grid place-items-center content-center gap-2 text-soft transition duration-200 not-has-disabled:cursor-pointer not-has-disabled:hover:text-ivory not-has-disabled:hover:brightness-125 has-focus-visible:outline-2 has-focus-visible:outline-ivory",
                photos.length === 0 ? "col-span-3 h-44 rounded-well lg:aspect-[4/5] lg:h-auto" : "aspect-square rounded-lg text-sm",
              )}
            >
              <ImagePlus size={24} strokeWidth={1.25} />
              {canSavePhotos ? "Add photos" : "Photos can't be saved yet"}
              <input
                type="file" accept="image/*" multiple disabled={!canSavePhotos} className="sr-only"
                onChange={(event) => { addPhotos(event.target.files); event.target.value = ""; }}
              />
            </label>
          )}
        </div>
      </div>

      <div className="space-y-8">
      {!item && (
        <div role="radiogroup" aria-label="Status" className="grid max-w-sm grid-cols-2 gap-1 rounded-xl border border-rim bg-surface p-1">
          {([["owned", "I own it"], ["preordered", "Pre-order"]] as const).map(([value, label]) => (
            <label
              key={value}
              className={clsx(
                "grid h-11 cursor-pointer place-items-center rounded-lg font-medium transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-ivory",
                status === value ? "bg-white/15 text-ivory" : "text-soft hover:text-ivory",
              )}
            >
              <input type="radio" name="status" value={value} checked={status === value} onChange={() => setStatus(value)} className="sr-only" />
              {label}
            </label>
          ))}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" name="name" defaultValue={item?.name} error={errors.name} autoComplete="off" className="sm:col-span-2" />
        <div className="flex items-start gap-2 sm:col-span-2">
          <SelectField
            label="Category" name="category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)}
            options={categories.map(({ id, name }) => ({ value: id, label: name }))}
            placeholder={categoryId ? undefined : "Choose one"} error={errors.category} className="flex-1"
          />
          {/* Lines up with the select, below its label */}
          <CategorySheet trigger={<Button className="mt-7 h-12 shrink-0">New category</Button>} onSaved={setCategoryId} />
        </div>
        {!item && !isPreorder && <MoneyField label="What it's worth" name="value" error={errors.value} placeholder="0" hint="Your best estimate. You can leave it blank." />}
        <MoneyField label={isPreorder ? "Full price" : "Price paid"} name="price" defaultValue={toInput(item?.price ?? null)} error={errors.price} placeholder="0" hint={isPreorder ? undefined : "Everything you spent on it, shipping included."} />
        {isPreorder && (
          <>
            <MoneyField label="Paid so far" name="paid" defaultValue={toInput(item?.paid || null)} error={errors.paid} placeholder="0" />
            <TextField label="Balance due" name="balanceDueOn" type="date" defaultValue={item?.balanceDueOn ?? ""} />
            <TextField label="Expected release" name="expectedRelease" type="month" placeholder="YYYY-MM" defaultValue={item?.expectedRelease ?? ""} />
          </>
        )}
      </div>

      {!showDetails && (
        <div><Button variant="quiet" className="-ml-5" onClick={() => setShowDetails(true)}>More details<ChevronDown size={18} /></Button></div>
      )}
      <div className={clsx("space-y-8", !showDetails && "hidden")}>
        <Group title="Details">
          {category.fields.map((field) => <AttributeField key={`${category.id}:${field.key}`} field={field} value={item?.attributes[field.key]} />)}
          <TextField label="Maker or brand" name="maker" list="makers" defaultValue={item?.maker} />
          <TextField label="Series" name="series" list="series" defaultValue={item?.series} />
          <SelectField label="Condition" name="condition" options={toOptions(conditions)} placeholder="Not set" defaultValue={item?.condition} />
          <TextField label={isPreorder ? "Ordered on" : "Bought on"} name="purchaseDate" type="date" defaultValue={item?.purchaseDate ?? ""} />
          <TextArea label="Notes" name="notes" defaultValue={item?.notes} className="sm:col-span-2" />
          {([["makers", suggest("maker")], ["series", suggest("series")]] as const).map(([id, values]) => (
            <datalist key={id} id={id}>{values.map((value) => <option key={value} value={value} />)}</datalist>
          ))}
        </Group>
      </div>

      <FormError>{saving.error}</FormError>
      <Button type="submit" variant="primary" forward disabled={saving.pending} className="w-full sm:w-auto">{submitLabel}</Button>
      </div>
    </form>
  );
}

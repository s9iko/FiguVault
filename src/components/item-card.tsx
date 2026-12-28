import clsx from "clsx";
import { Star } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { itemProfit, itemReturn, itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";
import { ItemArt } from "./item-art";
import { Profit } from "./profit";

const maker = (item: Item) => item.productLine || item.manufacturer || item.series;

/** Set `morph` on one card per item per page; transition names must be unique. */
export function ItemCard({ item, morph = false }: { item: Item; morph?: boolean }) {
  const value = itemValue(item);
  const art = <ItemArt item={item} className="aspect-[4/5] rounded-card transition duration-300 group-hover:brightness-115" />;
  return (
    <Link href={`/vault/${item.id}`} className="group block min-w-0 rounded-card">
      <div className="relative">
        {morph ? <ViewTransition name={`item-${item.id}`} share="morph" default="none">{art}</ViewTransition> : art}
        {item.isFavorite && <Star aria-label="Favorite" size={16} className="absolute top-3.5 right-3.5 fill-gold text-gold" />}
      </div>
      <h3 className="mt-3 line-clamp-2 text-[0.9375rem] leading-snug font-medium">{item.name}</h3>
      <p className="mt-1 truncate text-sm text-muted">{maker(item)}</p>
      <p className="mt-1.5 text-sm tabular-nums">
        {value === null ? <span className="text-muted">Not valued yet</span> : formatPeso(value)}
      </p>
    </Link>
  );
}

export function ItemRow({ item, className }: { item: Item; className?: string }) {
  const value = itemValue(item);
  return (
    <Link href={`/vault/${item.id}`} className={clsx("flex items-center gap-4 py-3 transition-colors hover:bg-surface", className)}>
      <ItemArt item={item} className="size-14 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">{item.name}</h3>
        <p className="mt-0.5 truncate text-sm text-muted">{maker(item)}</p>
      </div>
      <div className="shrink-0 text-right text-sm tabular-nums">
        <p>{value === null ? <span className="text-muted">Not valued yet</span> : formatPeso(value)}</p>
        <Profit amount={itemProfit(item)} ratio={itemReturn(item)} />
      </div>
    </Link>
  );
}

import clsx from "clsx";
import { ChevronRight, ImageOff, Star } from "lucide-react";
import Link from "next/link";
import { ViewTransition } from "react";
import { itemProfit, itemReturn, itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import type { Item } from "@/lib/types";
import { Profit } from "./profit";

const maker = (item: Item) => item.productLine || item.manufacturer || item.series;

/** The cover photo, or an empty case. `className` sets the size and corners. */
export function PieceArt({ item, photo = item.photos[0], label = false, className }: { item: Item; photo?: string; label?: boolean; className?: string }) {
  return (
    <span className={clsx("case relative grid place-items-center overflow-hidden after:absolute after:inset-0 after:rounded-[inherit] after:border after:border-white/12", className)}>
      {photo ? (
        // Photos are already resized before upload, so next/image adds nothing
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photo} alt={item.name}
          className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        <span className="grid place-items-center gap-2 text-sm text-soft">
          <ImageOff aria-hidden size={20} strokeWidth={1.25} />
          {label && "No photo yet"}
        </span>
      )}
    </span>
  );
}

/** Set `morph` on one card per item per page; transition names must be unique. */
export function PieceCard({ item, morph = false }: { item: Item; morph?: boolean }) {
  const value = itemValue(item);
  const art = <PieceArt item={item} label className="absolute! inset-0 rounded-card pb-20" />;
  return (
    <Link
      href={`/vault/${item.id}`}
      className="group relative block aspect-[2/3] min-w-0 rounded-card [contain-intrinsic-size:auto_24rem] [content-visibility:auto] sm:aspect-[4/5]"
    >
      {morph ? <ViewTransition name={`item-${item.id}`} share="morph" default="none">{art}</ViewTransition> : art}
      {item.isFavorite && (
        <span className="smoke absolute top-2.5 right-2.5 grid size-9 place-items-center rounded-full">
          <Star aria-label="Favorite" size={15} className="fill-ivory text-ivory" />
        </span>
      )}
      <div className="smoke absolute inset-x-1.5 bottom-1.5 rounded-[1.375rem] px-3.5 py-3 sm:inset-x-2 sm:bottom-2 sm:px-4 sm:py-3.5">
        <h3 className="line-clamp-2 text-sm leading-snug font-medium sm:text-[0.9375rem]">{item.name}</h3>
        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-x-3 text-[0.8125rem] sm:text-sm">
          <p className="max-w-full truncate text-white/80">{maker(item)}</p>
          <p className="tabular-nums">{value === null ? <span className="text-white/80">Not valued yet</span> : formatPeso(value)}</p>
        </div>
      </div>
    </Link>
  );
}

export function PieceRow({ item }: { item: Item }) {
  const value = itemValue(item);
  return (
    <Link
      href={`/vault/${item.id}`}
      className="group flex items-center gap-3 rounded-3xl bg-white/6 p-2 pr-3 transition-colors duration-200 hover:bg-white/12 sm:gap-4 sm:pr-5"
    >
      <PieceArt item={item} className="size-16 shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1">
        <h3 className="flex items-center gap-2 font-medium">
          <span className="truncate">{item.name}</span>
          {item.isFavorite && <Star aria-label="Favorite" size={13} className="shrink-0 fill-ivory text-ivory" />}
        </h3>
        <p className="mt-0.5 truncate text-sm text-soft">{maker(item)}</p>
      </div>
      <div className="shrink-0 text-right text-sm tabular-nums">
        <p>{value === null ? <span className="text-soft">Not valued yet</span> : formatPeso(value)}</p>
        <Profit amount={itemProfit(item)} ratio={itemReturn(item)} />
      </div>
      <ChevronRight aria-hidden size={18} strokeWidth={1.5} className="hidden shrink-0 text-soft sm:block" />
    </Link>
  );
}

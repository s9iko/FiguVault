import clsx from "clsx";
import { ChevronRight, ImageOff } from "lucide-react";
import Link from "next/link";
import { memo, ViewTransition } from "react";
import { itemValue } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { photoUrl } from "@/lib/photos";
import type { Item } from "@/lib/types";

const maker = (item: Item) => item.maker || item.series;

function Worth({ item }: { item: Item }) {
  if (item.status === "preordered") return <span className="text-soft">Pre-order</span>;
  const value = itemValue(item);
  return value === null ? <span className="text-soft">Not valued yet</span> : formatPeso(value);
}

/** The well a piece sits in: its cover photo, or empty. `className` sets the size and corners; `full` is for wells wider than a grid card. */
export function PieceArt({ item, photo = item.photos[0], label = false, full = false, className }: { item: Item; photo?: string; label?: boolean; full?: boolean; className?: string }) {
  return (
    <span className={clsx("well relative grid place-items-center overflow-hidden", className)}>
      {photo ? (
        // Photos are already resized before upload, so next/image adds nothing
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(photo, full ? "full" : "thumb")} alt={item.name} loading={full ? undefined : "lazy"}
          // The small one is usually here already, so the well is never empty while the large one loads
          style={full ? { backgroundImage: `url(${photoUrl(photo, "thumb")})` } : undefined}
          className="absolute inset-0 size-full bg-cover bg-center object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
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

/** Set `morph` on one card per item per page; transition names must be unique. Remembered, so typing a search does not redraw every card. */
export const PieceCard = memo(function PieceCard({ item, morph = false }: { item: Item; morph?: boolean }) {
  const art = <PieceArt item={item} label className="aspect-square rounded-well sm:aspect-[4/5]" />;
  return (
    <Link
      href={`/vault/${item.id}`}
      className="slab group flex min-w-0 flex-col rounded-box p-2 transition duration-300 [contain-intrinsic-size:auto_24rem] [content-visibility:auto] hover:brightness-125 active:scale-[0.985]"
    >
      {morph ? <ViewTransition name={`item-${item.id}`} share="morph" default="none">{art}</ViewTransition> : art}
      <div className="flex flex-1 flex-col px-2 pt-4 pb-3 sm:px-3">
        <h3 className="line-clamp-2 leading-snug font-medium">{item.name}</h3>
        <p className="mt-0.5 truncate text-sm text-soft">{maker(item)}</p>
        <p className="mt-auto pt-3 text-lg tracking-tight sm:text-xl"><Worth item={item} /></p>
      </div>
    </Link>
  );
});

export const PieceRow = memo(function PieceRow({ item }: { item: Item }) {
  return (
    <Link href={`/vault/${item.id}`} className="slab group flex items-center gap-3 rounded-2xl p-2 pr-4 transition duration-200 hover:brightness-135 sm:gap-4 sm:pr-5">
      <PieceArt item={item} className="size-16 shrink-0 rounded-xl" />
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-medium">{item.name}</h3>
        <p className="mt-0.5 truncate text-sm text-soft">{maker(item)}</p>
      </div>
      <p className="shrink-0 text-right tracking-tight sm:text-lg"><Worth item={item} /></p>
      <ChevronRight aria-hidden size={18} strokeWidth={1.75} className="hidden shrink-0 text-soft transition-transform duration-300 ease-out group-hover:translate-x-1 sm:block" />
    </Link>
  );
});

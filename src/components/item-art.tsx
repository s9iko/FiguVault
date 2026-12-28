import clsx from "clsx";
import { Blocks, Box, Gem, Landmark, Swords, Shapes, Sparkles, type LucideIcon } from "lucide-react";
import type { Item } from "@/lib/types";

const icons: Record<string, LucideIcon> = {
  "action-figures": Swords,
  "funko-pops": Box,
  statues: Landmark,
  "scale-figures": Sparkles,
  "model-kits": Blocks,
  "designer-toys": Shapes,
};

/** The cover photo, or a lit empty case when there is none. */
export function ItemArt({ item, photo = item.photos[0], className }: { item: Item; photo?: string; className?: string }) {
  const Icon = icons[item.categoryId] ?? Gem;
  return (
    <div className={clsx("vitrine relative grid place-items-center overflow-hidden", className)}>
      {photo ? (
        // Photos are already resized before upload, so next/image adds nothing
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={item.name} className="absolute inset-0 size-full object-cover" />
      ) : (
        <Icon aria-hidden strokeWidth={1.25} className="size-[32%] opacity-35 **:[vector-effect:non-scaling-stroke]" />
      )}
    </div>
  );
}

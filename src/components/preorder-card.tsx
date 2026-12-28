import Link from "next/link";
import { formatMonth } from "@/lib/dates";
import type { Item } from "@/lib/types";
import { PreorderProgress } from "./preorder-progress";

/** A box for something still on the way. `art` fills the well, `children` go below the progress. */
export function PreorderCard({ item, art, href, level: Title = "h2", children }: { item: Item; art: React.ReactNode; href?: string; level?: "h2" | "h3"; children?: React.ReactNode }) {
  return (
    <li className="slab flex min-w-0 flex-col rounded-box p-2">
      {art}
      <div className="flex flex-1 flex-col px-4 pt-6 pb-5">
        <Title className="text-2xl leading-snug font-medium tracking-tight">
          {href ? <Link href={href} className="underline-offset-4 hover:underline">{item.name}</Link> : item.name}
        </Title>
        <p className="mt-1 mb-8 text-soft">{item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}</p>
        <div className="mt-auto"><PreorderProgress item={item} /></div>
        {children}
      </div>
    </li>
  );
}

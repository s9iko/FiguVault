import clsx from "clsx";
import { Plus } from "lucide-react";
import Link from "next/link";

const look = "lit group relative block size-full rounded-2xl text-left transition duration-200 hover:brightness-105 active:scale-[0.985]";

/** The gold box at the end of a wall of boxes: room for one more of yours. */
export function LitTile({ href, onClick, className, children }: { href?: string; onClick?: () => void; className?: string; children: React.ReactNode }) {
  const face = (
    <>
      <Plus aria-hidden strokeWidth={1.25} className="absolute top-4 right-4 size-14 transition-transform duration-500 ease-out group-hover:rotate-90 lg:size-20" />
      <span className="headline absolute bottom-4 left-5 text-3xl lg:text-5xl">{children}</span>
    </>
  );
  return href ? <Link href={href} className={clsx(look, className)}>{face}</Link> : <button type="button" onClick={onClick} className={clsx(look, className)}>{face}</button>;
}

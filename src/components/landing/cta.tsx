import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

/** The landing page's main action: a key in two parts, the label and the way forward. */
export function CreateVault({ className }: { className?: string }) {
  return (
    <Link href="/sign-up" className={clsx("key group inline-flex h-14 items-stretch rounded-xl text-base font-semibold whitespace-nowrap active:translate-y-px", className)}>
      <span className="grid place-items-center px-6">Create your vault</span>
      <span className="grid w-13 place-items-center border-l border-ink/20">
        <ChevronRight aria-hidden size={20} strokeWidth={2} className="transition-transform duration-300 ease-out group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

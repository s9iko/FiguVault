"use client";

import clsx from "clsx";
import { Clock3, Folder, House, LayoutGrid, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ButtonLink } from "./ui/button";

export const links = [
  { href: "/", label: "Overview", icon: House },
  { href: "/vault", label: "Vault", icon: LayoutGrid },
  { href: "/preorders", label: "Pre-orders", icon: Clock3 },
  { href: "/collections", label: "Collections", icon: Folder },
];

export function Wordmark() {
  // Fixed brand mark: its font and colors don't follow the page
  return (
    <span className="[font-family:var(--font-inter)] text-lg font-semibold tracking-tight text-[#f1ede5]">
      Figu<span className="text-[#c6a875]">Vault</span>
    </span>
  );
}

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  const sideLink = ({ href, label, icon: Icon }: (typeof links)[number]) => (
    <Link
      key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
      className={clsx(
        "flex h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] transition-colors duration-200",
        isActive(href) ? "bg-surface text-ivory" : "text-soft hover:text-ivory",
      )}
    >
      <Icon size={19} strokeWidth={1.75} className={clsx(isActive(href) && "text-gold")} />
      {label}
    </Link>
  );
  const [overview, vault, preorders, collections] = links;

  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-line p-5 lg:flex">
        <Link href="/" className="mb-8 px-3 pt-2"><Wordmark /></Link>
        <nav aria-label="Main" className="grid gap-1">{links.map(sideLink)}</nav>
        <ButtonLink href="/add" variant="primary" className="mt-6"><Plus size={18} />Add item</ButtonLink>
        <div className="mt-auto">{sideLink({ href: "/settings", label: "Settings", icon: Settings })}</div>
      </aside>

      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] lg:hidden">
        <Link href="/"><Wordmark /></Link>
        <Link href="/settings" aria-label="Settings" className="grid size-11 place-items-center rounded-full text-soft">
          <Settings size={20} strokeWidth={1.75} />
        </Link>
      </header>

      <nav
        aria-label="Main"
        className="glass fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 items-center rounded-3xl p-1.5 lg:hidden"
      >
        {[overview, vault, null, preorders, collections].map((link) =>
          link === null ? (
            <Link
              key="add" href="/add" aria-label="Add item"
              className="mx-auto grid size-12 place-items-center rounded-full bg-gold text-obsidian transition active:scale-95"
            >
              <Plus size={22} />
            </Link>
          ) : (
            <Link
              key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}
              className={clsx("grid h-13 place-items-center content-center gap-1 text-[0.6875rem] transition-colors", isActive(link.href) ? "text-gold" : "text-ivory/70")}
            >
              <link.icon size={20} strokeWidth={1.75} />
              {link.label}
            </Link>
          ),
        )}
      </nav>
    </>
  );
}

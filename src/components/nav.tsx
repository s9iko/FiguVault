"use client";

import clsx from "clsx";
import { Clock3, Folder, House, LayoutGrid, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ButtonLink } from "./ui/button";

const links = [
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
  const [overview, vault, preorders, collections] = links;

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-8 z-30 hidden lg:block">
        <div className="mx-auto max-w-[96rem] px-10">
          <div className="smoke pointer-events-auto [--smoke:0.88] grid h-15 grid-cols-[1fr_auto_1fr] items-center rounded-full pr-2 pl-6">
            <Link href="/" className="w-fit rounded-md"><Wordmark /></Link>
            <nav aria-label="Main" className="flex gap-1">
              {links.map(({ href, label }) => (
                <Link
                  key={href} href={href} aria-current={isActive(href) ? "page" : undefined}
                  className={clsx(
                    "grid h-11 place-items-center rounded-full px-5 text-[0.9375rem] transition-colors duration-200",
                    isActive(href) ? "bg-white/15 text-ivory" : "text-white/80 hover:text-white",
                  )}
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-2 justify-self-end">
              <Link href="/settings" aria-label="Settings" title="Settings" className="grid size-11 place-items-center rounded-full text-white/80 transition-colors hover:text-white">
                <Settings size={19} strokeWidth={1.5} />
              </Link>
              <ButtonLink href="/add" variant="primary"><Plus size={18} />Add item</ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <header className="flex items-center justify-between pt-[max(0.5rem,env(safe-area-inset-top))] pr-3 pb-2 pl-6 lg:hidden">
        <Link href="/" className="py-2"><Wordmark /></Link>
        <Link href="/settings" aria-label="Settings" className="grid size-11 place-items-center rounded-full text-soft">
          <Settings size={20} strokeWidth={1.5} />
        </Link>
      </header>

      <nav
        aria-label="Main"
        className="smoke [--smoke:0.88] fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 items-center rounded-full p-1.5 lg:hidden"
      >
        {[overview, vault, null, preorders, collections].map((link) =>
          link === null ? (
            <Link
              key="add" href="/add" aria-label="Add item"
              className="mx-auto grid size-12 place-items-center rounded-full bg-ivory text-obsidian transition active:scale-95"
            >
              <Plus size={22} strokeWidth={1.75} />
            </Link>
          ) : (
            <Link
              key={link.href} href={link.href} aria-current={isActive(link.href) ? "page" : undefined}
              className={clsx(
                "grid h-13 place-items-center content-center gap-1 rounded-full text-[0.6875rem] transition-colors",
                isActive(link.href) ? "bg-white/15 text-ivory" : "text-white/80",
              )}
            >
              <link.icon size={19} strokeWidth={1.5} />
              {link.label}
            </Link>
          ),
        )}
      </nav>
    </>
  );
}

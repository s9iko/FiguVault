"use client";

import clsx from "clsx";
import { ChevronRight, Clock3, House, LayoutGrid, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Wordmark() {
  // Fixed brand mark: its font and colors don't follow the page
  return (
    <span className="[font-family:var(--font-inter)] text-lg font-semibold tracking-tight text-[#f1ede5]">
      Figu<span className="text-[#c6a875]">Vault</span>
    </span>
  );
}

type NavLink = { href: string; label: string };

/** The bar set into the top edge of every page: links left, wordmark in the middle, one action right. */
function NavBar({
  label, links, home, second, action, icon, phoneActions = true,
}: { label: string; links: NavLink[]; home: string; second: NavLink; action: NavLink; icon: React.ReactNode; phoneActions?: boolean }) {
  const pathname = usePathname();
  const current = (href: string) => (pathname.startsWith(href) ? "page" : undefined);
  const link = "relative grid place-items-center px-2 whitespace-nowrap text-soft sm:px-4 transition-colors duration-200 aria-[current=page]:text-ivory aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-2 sm:aria-[current=page]:after:inset-x-4 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-px aria-[current=page]:after:bg-ivory";
  return (
    <header className="bar nav-bar fixed inset-x-3 top-3 z-30 grid h-15 grid-cols-[1fr_auto] items-stretch rounded-xl font-mono text-[0.8125rem] lg:grid-cols-[1fr_auto_1fr]">
      <nav aria-label={label} className="hidden items-stretch pl-4 lg:flex">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={current(href)} className={clsx(link, "hover:text-gold")}>{label}</Link>
        ))}
      </nav>
      <div className="flex items-center pl-4 sm:pl-5 lg:pl-0"><Link href={home} className="rounded-md py-2"><Wordmark /></Link></div>
      <div className={clsx("items-stretch justify-end", phoneActions ? "flex" : "hidden lg:flex")}>
        <Link href={second.href} aria-current={current(second.href)} className={clsx(link, "hover:text-ivory sm:px-6 sm:aria-[current=page]:after:inset-x-6")}>{second.label}</Link>
        <span aria-hidden className="my-3 w-px bg-rim" />
        <Link href={action.href} aria-current={current(action.href)} className="group flex items-center gap-2 px-2.5 whitespace-nowrap transition-colors duration-200 hover:text-gold sm:gap-6 sm:px-6">
          {action.label}
          {icon}
        </Link>
      </div>
    </header>
  );
}

/** For the landing page and the account screens */
export function SiteNav({ links = [] }: { links?: NavLink[] }) {
  return (
    <NavBar
      label="On this page" links={links} home="/"
      second={{ href: "/sign-in", label: "Sign in" }} action={{ href: "/sign-up", label: "Create account" }}
      icon={<ChevronRight aria-hidden size={16} strokeWidth={1.75} className="transition-transform duration-300 ease-out group-hover:translate-x-1 max-sm:hidden" />}
    />
  );
}

const overview = { href: "/overview", label: "Overview", icon: House };
const vault = { href: "/vault", label: "Vault", icon: LayoutGrid };
const preorders = { href: "/preorders", label: "Pre-orders", icon: Clock3 };
const settings = { href: "/settings", label: "Settings", icon: Settings };

export function VaultNav() {
  const pathname = usePathname();
  return (
    <>
      <NavBar
        label="Main" links={[overview, vault, preorders]} home="/overview" second={settings} action={{ href: "/add", label: "Add item" }} phoneActions={false}
        icon={<Plus aria-hidden size={16} strokeWidth={1.75} className="transition-transform duration-500 ease-out group-hover:rotate-90" />}
      />

      {/* Phones: within reach of a thumb */}
      <nav
        aria-label="Main"
        className="bar fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto grid max-w-md grid-cols-5 items-center rounded-xl p-1.5 lg:hidden"
      >
        {[overview, vault, null, preorders, settings].map((link) =>
          link === null ? (
            <Link key="add" href="/add" aria-label="Add item" className="key mx-auto grid size-12 place-items-center rounded-xl active:translate-y-px">
              <Plus size={22} strokeWidth={1.75} />
            </Link>
          ) : (
            <Link
              key={link.href} href={link.href} aria-current={pathname.startsWith(link.href) ? "page" : undefined}
              className="grid h-13 place-items-center content-center gap-1 rounded-lg text-xs text-soft transition-colors aria-[current=page]:bg-white/10 aria-[current=page]:text-ivory"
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

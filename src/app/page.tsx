import clsx from "clsx";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { Geist_Mono, Hanken_Grotesk } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import { CollectExplorer } from "@/components/landing/collect-explorer";
import { CreateVault } from "@/components/landing/cta";
import { PieceCarousel } from "@/components/landing/piece-carousel";
import { Wordmark } from "@/components/nav";
import { PreorderProgress } from "@/components/preorder-progress";
import { getCategory, starterCategories } from "@/lib/categories";
import { formatMonth } from "@/lib/dates";
import { itemValue, sortPreorders, summarize, valueByCategory } from "@/lib/finance";
import { createLandingItems } from "@/lib/landing-data";
import { formatPeso } from "@/lib/money";

export const metadata: Metadata = {
  description: "A private vault for every kind of collector. Keep what you own in one place and see what it's all worth.",
};

// Rebuild daily so the example due dates stay in the future
export const revalidate = 86400;

// Both carry the peso sign
const hanken = Hanken_Grotesk({ variable: "--font-hanken", subsets: ["latin", "latin-ext"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const wrap = "mx-auto max-w-[96rem] px-4 sm:px-8 xl:px-12";
const section = "mt-28 scroll-mt-24 lg:mt-44";
const heading = "headline text-[2.75rem] sm:text-6xl xl:text-7xl";

const sections = [
  { href: "#collection", label: "Collection" },
  { href: "#value", label: "Value" },
  { href: "#pre-orders", label: "Pre-orders" },
];

/** Stands at the end of the page, tallest in the middle. Phones show the inner three */
const lineup = ["sneakers", "blind-boxes", "funko-pops", "action-figures", "designer-toys", "trading-cards", "watches"];

export default function LandingPage() {
  const { owned, preordered } = createLandingItems();
  const categories = starterCategories;
  const total = summarize(owned);
  const values = valueByCategory(owned);
  const largest = values.slice(0, 5).map(({ categoryId, value }) => ({ id: categoryId, name: getCategory(categoryId, categories).name, value }));
  const rest = values.slice(5);
  const parts = [...largest, { id: "", name: `${rest.length} more categories`, value: rest.reduce((sum, { value }) => sum + value, 0) }];
  // Three columns, each as wide as its share of the total
  const columns = [parts.slice(0, 1), parts.slice(1, 3), parts.slice(3)].filter((column) => column.length > 0);
  const preorders = sortPreorders(preordered).slice(0, 2);
  const showpieces = owned.map((item) => {
    const { name, fields } = getCategory(item.categoryId, categories);
    const value = itemValue(item);
    return {
      id: item.categoryId,
      name,
      tracks: fields.map(({ label }, index) => (index ? label.toLowerCase() : label)).join(", "),
      value: value === null ? "Not valued yet" : formatPeso(value),
    };
  });

  return (
    <div className={`landing overflow-x-clip ${hanken.variable} ${geistMono.variable}`}>
      <header className="nav-bar fixed inset-x-3 top-3 z-30 grid h-15 grid-cols-[1fr_auto] items-stretch rounded-xl font-mono text-[0.8125rem] lg:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="On this page" className="hidden items-stretch pl-4 lg:flex">
          {sections.map(({ href, label }) => (
            <a key={href} href={href} className="grid place-items-center px-4 text-soft transition-colors duration-200 hover:text-gold">{label}</a>
          ))}
        </nav>
        <div className="flex items-center pl-5 lg:pl-0"><Wordmark /></div>
        <div className="flex items-stretch justify-end">
          <Link href="/sign-in" className="grid place-items-center px-4 text-soft transition-colors duration-200 hover:text-ivory sm:px-6">Sign in</Link>
          <span aria-hidden className="my-3 w-px bg-rim" />
          <Link href="/sign-up" className="group flex items-center gap-2 px-4 transition-colors duration-200 hover:text-gold sm:gap-6 sm:px-6">
            Create account
            <ChevronRight aria-hidden size={16} strokeWidth={1.75} className="transition-transform duration-300 ease-out group-hover:translate-x-1" />
          </Link>
        </div>
      </header>

      <main>
        <PieceCarousel
          pieces={showpieces}
          title={<h1 className="headline text-[clamp(2.25rem,12.2vw,3.25rem)] sm:text-7xl lg:text-[clamp(2.6rem,4.5vw,5.25rem)]">Open to every collector</h1>}
        >
          <p className="mb-6 max-w-[21rem] text-lg leading-snug text-pretty text-soft">
            Figures, cards, sneakers, watches, or something only you collect. Keep it all in one private vault and see what it&apos;s worth.
          </p>
          <CreateVault className="pointer-events-auto" />
        </PieceCarousel>

        <section id="collection" className={`${wrap} ${section}`}>
          <CollectExplorer items={owned} categories={categories} heading={<h2 className={heading}><label htmlFor="collect">What do you collect?</label></h2>} />
          <p className="mt-5 text-sm text-soft">Example items and prices.</p>
        </section>

        <section id="value" className={`${wrap} ${section}`}>
          <div className="lit grid gap-x-16 gap-y-14 rounded-[1.25rem] p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <h2 className={`${heading} max-w-[11ch]`}>One number for all of it</h2>
              <p className="mt-6 max-w-[27rem] text-lg leading-snug text-soft">Give a piece a value once and it counts toward your total. Change it only when you feel like it.</p>
            </div>
            <div className="self-end lg:text-right">
              <p className="text-[clamp(4rem,11vw,10.5rem)] leading-[0.8] font-medium tracking-[-0.04em]">{formatPeso(total.totalValue)}</p>
              <p className="mt-6 text-soft lg:mt-8">Based on {total.valued} of {total.owned} example items</p>
            </div>
          </div>

          {/* Every slab is as large as its share of the total */}
          <div className="mt-3 flex flex-col gap-3 lg:h-[31rem] lg:flex-row">
            {columns.map((column, index) => (
              <ul
                key={column[0].id} style={{ flexGrow: column.reduce((sum, { value }) => sum + value, 0) }}
                className={clsx("flex min-w-0 basis-0 gap-3 lg:flex-col", index === 2 && "flex-col")}
              >
                {column.map(({ id, name, value }) => {
                  const small = value < total.totalValue / 12;
                  return (
                    <li
                      key={id} style={{ flexGrow: value }}
                      className={clsx(
                        "slab relative flex min-w-0 basis-0 justify-between overflow-hidden rounded-2xl px-5",
                        small ? "min-h-15 items-center gap-3" : "min-h-52 flex-col py-5 lg:min-h-0",
                      )}
                    >
                      {id && !small && (
                        <Image src={`/pieces/${id}.webp`} alt="" width={640} height={640} sizes="28rem" className="absolute top-1/2 right-0 h-[96%] w-auto max-w-[80%] -translate-y-1/2 object-contain object-right" />
                      )}
                      <span className="relative">{name}</span>
                      <span className={clsx("relative tracking-tight", small ? "text-lg" : "text-3xl lg:text-4xl")}>{formatPeso(value)}</span>
                    </li>
                  );
                })}
              </ul>
            ))}
          </div>
        </section>

        <section id="pre-orders" className={`${wrap} ${section} grid gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.4fr]`}>
          <div className="self-start lg:sticky lg:top-28">
            <h2 className={heading}>Still on the way? Keep that too</h2>
            <p className="mt-6 max-w-[27rem] text-lg leading-snug text-pretty text-soft">
              See what you&apos;ve paid on a pre-order, what&apos;s left and when it&apos;s due. When it arrives, it moves into your vault with everything you filled in.
            </p>
          </div>
          <ul className="grid gap-3 md:grid-cols-2">
            {preorders.map((item) => (
              <li key={item.id} className="slab rounded-[1.25rem] p-2">
                {/* Not here yet, so only its outline is in the box */}
                <div className="well relative h-80 overflow-hidden rounded-[0.8rem] sm:h-[26rem]">
                  <Image src={`/pieces/${item.categoryId}.webp`} alt="" fill sizes="28rem" className="object-contain p-6 opacity-85 brightness-0" />
                </div>
                <div className="px-4 pt-6 pb-5">
                  <h3 className="text-2xl leading-snug font-medium tracking-tight">{item.name}</h3>
                  <p className="mt-1 mb-8 text-soft">{item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}</p>
                  <PreorderProgress item={item} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="relative mx-3 mt-28 mb-3 overflow-hidden rounded-xl border border-rim px-5 pt-14 sm:px-9 lg:mt-44 lg:pt-20">
          <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1fr_auto]">
            <h2 className="headline max-w-[11ch] text-[3.25rem] sm:text-7xl lg:text-[clamp(4.5rem,7vw,6rem)]">If you collect it, it belongs</h2>
            <div>
              <p className="mb-6 max-w-[24rem] text-lg leading-snug text-pretty text-soft">Start with one piece. A name and a category are all it takes, and only you can see it.</p>
              <CreateVault />
            </div>
          </div>
          <div aria-hidden className="relative mt-16 flex items-end justify-center pb-8 lg:mt-24">
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-[radial-gradient(50%_50%_at_50%_70%,rgb(255_255_255/0.16),transparent)]" />
            {lineup.map((id, index) => (
              <Image
                key={id} src={`/pieces/${id}.webp`} alt="" width={1000} height={1000} sizes="(min-width: 640px) 16vw, 34vw"
                className={clsx("relative -mx-[1%] h-auto w-[35%] sm:w-[16%]", (index < 2 || index > 4) && "max-sm:hidden")}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

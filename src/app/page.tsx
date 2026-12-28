import type { Metadata } from "next";
import Image from "next/image";
import { CategorySlabs } from "@/components/category-slabs";
import { CollectExplorer } from "@/components/landing/collect-explorer";
import { CreateVault } from "@/components/landing/cta";
import { PieceCarousel } from "@/components/landing/piece-carousel";
import { SiteNav } from "@/components/nav";
import { heading, wrap } from "@/components/page-header";
import { PreorderCard } from "@/components/preorder-card";
import { frame, Lineup } from "@/components/showcase";
import { getCategory, starterCategories } from "@/lib/categories";
import { itemValue, sortPreorders, summarize, valueByCategory } from "@/lib/finance";
import { createLandingItems } from "@/lib/landing-data";
import { formatPeso } from "@/lib/money";

export const metadata: Metadata = {
  description: "A private vault for every kind of collector. Keep what you own in one place and see what it's all worth.",
};

// Rebuild daily so the example due dates stay in the future
export const revalidate = 86400;

const section = "mt-28 scroll-mt-24 lg:mt-44";

const sections = [
  { href: "#collection", label: "Collection" },
  { href: "#value", label: "Value" },
  { href: "#pre-orders", label: "Pre-orders" },
];

export default function LandingPage() {
  const { owned, preordered } = createLandingItems();
  const categories = starterCategories;
  const total = summarize(owned);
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
    <>
      <SiteNav links={sections} />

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
          <div className="lit grid gap-x-16 gap-y-14 rounded-box p-6 sm:p-10 lg:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <h2 className={`${heading} max-w-[11ch]`}>One number for all of it</h2>
              <p className="mt-6 max-w-[27rem] text-lg leading-snug text-soft">Give a piece a value once and it counts toward your total. Change it only when you feel like it.</p>
            </div>
            <div className="self-end lg:text-right">
              <p className="text-[clamp(4rem,11vw,10.5rem)] leading-[0.8] font-medium tracking-[-0.04em]">{formatPeso(total.totalValue)}</p>
              <p className="mt-6 text-soft lg:mt-8">Based on {total.valued} of {total.owned} example items</p>
            </div>
          </div>

          <div className="mt-3"><CategorySlabs values={valueByCategory(owned)} categories={categories} limit={5} /></div>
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
              <PreorderCard
                key={item.id} item={item} level="h3"
                art={
                  // Not here yet, so only its outline is in the box
                  <div className="well relative h-80 overflow-hidden rounded-well sm:h-[26rem]">
                    <Image src={`/pieces/${item.categoryId}.webp`} alt="" fill sizes="28rem" className="object-contain p-6 opacity-85 brightness-0" />
                  </div>
                }
              />
            ))}
          </ul>
        </section>

        <section className={`${frame} mt-28 px-5 pt-14 sm:px-9 lg:mt-44 lg:pt-20`}>
          <div className="grid items-end gap-x-16 gap-y-8 lg:grid-cols-[1fr_auto]">
            <h2 className="headline max-w-[11ch] text-[3.25rem] sm:text-7xl lg:text-[clamp(4.5rem,7vw,6rem)]">If you collect it, it belongs</h2>
            <div>
              <p className="mb-6 max-w-[24rem] text-lg leading-snug text-pretty text-soft">Start with one piece. A name and a category are all it takes, and only you can see it.</p>
              <CreateVault />
            </div>
          </div>
          <Lineup className="relative mt-16 lg:mt-24" />
        </section>
      </main>
    </>
  );
}

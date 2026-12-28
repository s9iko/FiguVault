import clsx from "clsx";
import type { Metadata } from "next";
import Image from "next/image";
import { CollectExplorer } from "@/components/landing/collect-explorer";
import { PieceCarousel } from "@/components/landing/piece-carousel";
import { Wordmark } from "@/components/nav";
import { PreorderProgress } from "@/components/preorder-progress";
import { StageBand } from "@/components/stage";
import { ButtonLink } from "@/components/ui/button";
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

const wrap = "mx-auto max-w-[96rem] px-5 sm:px-10 xl:px-18";
const heading = "title text-4xl sm:text-5xl xl:text-6xl";

const createVault = <ButtonLink href="/sign-up" variant="primary" className="pointer-events-auto min-h-13 px-7 text-base">Create your vault</ButtonLink>;

/** Taken from the pieces themselves, largest share first */
const shares = ["bg-[#2b6296]", "bg-[#bd1f2d]", "bg-[#e5803c]", "bg-[#4a4c55]", "bg-[#cfd2d9]"];

/** Stands at the end of the page, tallest in the middle. Phones show the inner three */
const lineup = ["sneakers", "blind-boxes", "funko-pops", "action-figures", "designer-toys", "trading-cards", "watches"];

export default function LandingPage() {
  const { owned, preordered } = createLandingItems();
  const categories = starterCategories;
  const total = summarize(owned);
  const values = valueByCategory(owned);
  const breakdown = values.slice(0, shares.length).map(({ categoryId, value }) => ({ id: categoryId, name: getCategory(categoryId, categories).name, value }));
  const rest = values.slice(shares.length);
  const others = rest.reduce((sum, { value }) => sum + value, 0);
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
    <div className="overflow-x-clip">
      <header className="pointer-events-none fixed inset-x-0 top-3 z-30 sm:top-4 lg:top-8">
        <div className="mx-auto max-w-[96rem] px-3 sm:px-4 lg:px-10">
          <div className="glass pointer-events-auto flex h-15 items-center justify-between rounded-full pr-2 pl-6 [--glass:0.6]">
            <Wordmark />
            <div className="flex items-center gap-1">
              <ButtonLink href="/sign-in" variant="quiet">Sign in</ButtonLink>
              <ButtonLink href="/sign-up" variant="primary" className="max-sm:hidden">Create account</ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <main>
        <PieceCarousel pieces={showpieces}>
          <h1 className="title mx-auto max-w-[12ch] text-[2.75rem] sm:max-w-none sm:text-5xl lg:text-6xl xl:text-7xl">Open to every collector</h1>
          <p className="mx-auto mt-4 max-w-[34rem] text-balance sm:text-lg">
            Figures, cards, sneakers, watches, or something only you collect. Keep it all in one private vault and see what it&apos;s worth.
          </p>
          <div className="mt-5">{createVault}</div>
        </PieceCarousel>

        <section className={`${wrap} mt-24 lg:mt-40`}>
          <h2 className={`${heading} mb-8 text-center sm:mb-10`}><label htmlFor="collect">What do you collect?</label></h2>
          <CollectExplorer items={owned} categories={categories} />
          <p className="mt-8 text-center text-sm text-soft">Example items and prices.</p>
        </section>

        <section className="mt-24 px-3 sm:px-4 lg:mt-40">
          <div className="stage-light relative mx-auto max-w-[94rem] overflow-hidden rounded-[2rem] px-5 py-12 sm:rounded-[2.5rem] sm:px-10 sm:py-16 xl:px-14 xl:py-20">
            <StageBand />
            <div className="relative">
              <div className="grid items-end gap-x-16 gap-y-10 lg:grid-cols-[1.2fr_1fr]">
                <div>
                  <h2 className={`${heading} max-w-[14ch]`}>One number for all of it</h2>
                  <p className="mt-5 max-w-[30rem] text-soft">Give a piece a value once and it counts toward your total. Change it only when you feel like it.</p>
                </div>
                <div className="lg:text-right">
                  <p className="text-[clamp(3.25rem,7.4vw,7rem)] leading-[0.9] font-light tracking-[-0.04em] tabular-nums">{formatPeso(total.totalValue)}</p>
                  <p className="mt-4 text-sm text-soft">Based on {total.valued} of {total.owned} example items</p>
                </div>
              </div>

              <div aria-hidden className="mt-12 flex h-11 gap-0.5 overflow-hidden rounded-[0.875rem] sm:h-14 lg:mt-16">
                {breakdown.map(({ id, value }, index) => <div key={id} className={shares[index]} style={{ flexGrow: value }} />)}
                <div className="bg-[#9a9ca4]" style={{ flexGrow: others }} />
              </div>
              <ul className="mt-6 grid gap-x-12 tabular-nums md:grid-cols-2 xl:grid-cols-3">
                {[...breakdown, { id: "", name: `${rest.length} more categories`, value: others }].map(({ id, name, value }, index) => (
                  <li key={id} className="flex min-h-18 items-center gap-3 border-b border-line">
                    <span className={clsx("size-3 shrink-0 rounded-full", shares[index] ?? "bg-[#9a9ca4]")} />
                    {id && <Image src={`/pieces/${id}.webp`} alt="" width={52} height={52} className="size-13 object-contain" />}
                    <span className="mr-auto">{name}</span>
                    <span className="text-xl font-light tracking-tight">{formatPeso(value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={`${wrap} mt-24 lg:mt-40`}>
          <div className="grid items-end gap-x-16 gap-y-5 lg:grid-cols-[1.2fr_1fr]">
            <h2 className={`${heading} max-w-[16ch]`}>Still on the way? Keep that too</h2>
            <p className="max-w-[34rem] text-soft">
              See what you&apos;ve paid on a pre-order, what&apos;s left and when it&apos;s due. When it arrives, it moves into your vault with everything you filled in.
            </p>
          </div>
          <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:mt-14">
            {preorders.map((item) => (
              <li key={item.id} className="case relative overflow-hidden rounded-[2.5rem] p-3 pt-0">
                {/* Not here yet, so only its outline is in the box */}
                <div className="relative mx-auto h-72 max-w-md sm:h-96">
                  <Image src={`/pieces/${item.categoryId}.webp`} alt="" fill sizes="28rem" className="translate-y-8 scale-110 object-contain opacity-75 brightness-0" />
                </div>
                <div className="glass relative rounded-[1.75rem] p-6 sm:p-7">
                  <h3 className="text-xl leading-snug">{item.name}</h3>
                  <p className="mt-1 mb-6 text-sm text-soft">{item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}</p>
                  <PreorderProgress item={item} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="relative mt-24 overflow-hidden lg:mt-40">
          <div className={`${wrap} text-center`}>
            <h2 className="title mx-auto max-w-[13ch] text-[2.75rem] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">If you collect it, it belongs</h2>
            <p className="mx-auto mt-6 max-w-[30rem] text-lg text-balance">Start with one piece. A name and a category are all it takes, and only you can see it.</p>
            <div className="mt-8">{createVault}</div>
          </div>
          <div aria-hidden className="relative mx-auto mt-14 flex max-w-[110rem] items-end justify-center px-2 pb-10 lg:pb-16">
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(50%_50%_at_50%_62%,rgb(255_255_255/0.2),transparent)]" />
            {lineup.map((id, index) => (
              <Image
                key={id} src={`/pieces/${id}.webp`} alt="" width={1000} height={1000} sizes="(min-width: 640px) 16vw, 30vw"
                className={clsx("relative -mx-[1.2%] h-auto w-[30%] sm:w-[16%]", (index < 2 || index > 4) && "max-sm:hidden")}
              />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

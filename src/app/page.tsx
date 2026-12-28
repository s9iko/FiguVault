import type { Metadata } from "next";
import { CollectExplorer } from "@/components/landing/collect-explorer";
import { Ribbon } from "@/components/landing/ribbon";
import { Wordmark } from "@/components/nav";
import { PreorderProgress } from "@/components/preorder-progress";
import { StageBand } from "@/components/stage";
import { ButtonLink } from "@/components/ui/button";
import { getCategory, OTHER, starterCategories } from "@/lib/categories";
import { formatMonth } from "@/lib/dates";
import { sortPreorders, summarize, valueByCategory } from "@/lib/finance";
import { formatPeso } from "@/lib/money";
import { createSampleItems, sampleCategories } from "@/lib/sample-data";

export const metadata: Metadata = {
  description: "A private vault for every kind of collector. Keep what you own in one place and see what it's all worth.",
};

// Rebuild daily so the example due dates stay in the future
export const revalidate = 86400;

const wrap = "mx-auto max-w-[96rem] px-5 sm:px-10 xl:px-18";
const heading = "title text-4xl sm:text-5xl xl:text-6xl";

const createVault = <ButtonLink href="/sign-up" variant="primary" className="min-h-13 px-7 text-base">Create your vault</ButtonLink>;

export default function LandingPage() {
  const items = createSampleItems();
  const owned = items.filter((item) => item.status === "owned");
  const categories = [...starterCategories, ...sampleCategories];
  const total = summarize(owned);
  const breakdown = valueByCategory(owned).slice(0, 6);
  const preorders = sortPreorders(items.filter((item) => item.status === "preordered")).slice(0, 2);

  return (
    <div className="overflow-x-clip">
      <header className="pointer-events-none fixed inset-x-0 top-3 z-30 sm:top-4 lg:top-8">
        <div className="mx-auto max-w-[96rem] px-3 sm:px-4 lg:px-10">
          <div className="smoke pointer-events-auto [--smoke:0.88] flex h-15 items-center justify-between rounded-full pr-2 pl-6">
            <Wordmark />
            <div className="flex items-center gap-1">
              <ButtonLink href="/sign-in" variant="quiet">Sign in</ButtonLink>
              <ButtonLink href="/sign-up" variant="primary" className="max-sm:hidden">Create account</ButtonLink>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section data-hero className="relative pt-28 sm:pt-34 lg:pt-40">
          <Ribbon className="pointer-events-none absolute inset-x-0 top-0 h-[50rem] w-full sm:h-[66rem]" />
          <div className={`${wrap} relative grid items-end gap-x-16 gap-y-6 lg:grid-cols-[1.7fr_1fr]`}>
            <h1 className="title text-[3rem] sm:text-7xl xl:text-[6rem]">Open to every collector</h1>
            <div className="lg:pb-3">
              <p className="max-w-[30rem] text-lg">
                Cards, coins, sneakers, figures, or something only you collect. Keep it all in one private vault and see what it&apos;s worth.
              </p>
              <div className="mt-6">{createVault}</div>
            </div>
          </div>
          <div className="relative mx-auto mt-10 max-w-[96rem] px-3 sm:px-10 lg:mt-14 xl:px-18">
            <CollectExplorer items={owned} categories={categories} />
            <p className="mt-4 px-2 text-center text-sm text-soft">Example items and prices.</p>
          </div>
        </section>

        <section className={`${wrap} mt-28 lg:mt-44`}>
          <h2 className="sr-only">Categories</h2>
          <p className="title text-[2.125rem] leading-[1.15] text-soft sm:text-6xl xl:text-[5.25rem]">
            {starterCategories.filter(({ id }) => id !== OTHER).map(({ name }) => `${name}, `)}
            <span className="text-ivory">and whatever you call yours.</span>
          </p>
          <p className="mt-10 ml-auto max-w-[32rem] text-lg text-soft">
            Those are the categories waiting for you. If yours isn&apos;t there, name it and pick the details that matter: a nib, a mint mark, a shoe size. It works like all the others.
          </p>
        </section>

        <section className="mt-28 px-3 sm:px-4 lg:mt-44">
          <div className="stage-light relative mx-auto max-w-[94rem] overflow-hidden rounded-[2rem] px-5 py-12 sm:rounded-[2.5rem] sm:px-10 sm:py-16 xl:px-14 xl:py-20">
            <StageBand />
            <div className="relative grid gap-x-16 gap-y-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
              <div>
                <h2 className={`${heading} max-w-[14ch]`}>One number for all of it</h2>
                <p className="mt-5 max-w-[30rem] text-soft">
                  Give a piece a value once and it counts toward your total. Change it only when you feel like it.
                </p>
                <p className="mt-12 text-[clamp(3.25rem,10vw,8rem)] leading-[0.9] font-light tracking-[-0.04em] tabular-nums lg:mt-24">{formatPeso(total.totalValue)}</p>
                <p className="mt-4 text-sm text-soft">Based on {total.valued} of {total.owned} example items</p>
              </div>
              <ul className="tabular-nums">
                {breakdown.map(({ categoryId, value }) => (
                  <li key={categoryId} className="flex min-h-14 items-center justify-between gap-4 border-t border-line">
                    <span>{getCategory(categoryId, categories).name}</span>
                    <span className="text-xl font-light tracking-tight">{formatPeso(value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={`${wrap} mt-28 grid grid-cols-1 gap-x-16 gap-y-10 lg:mt-44 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]`}>
          <div>
            <h2 className={heading}>Still on the way? Keep that too</h2>
            <p className="mt-5 max-w-md text-soft">
              See what you&apos;ve paid on a pre-order, what&apos;s left and when it&apos;s due. When it arrives, it moves into your vault with everything you filled in.
            </p>
          </div>
          <ul className="space-y-4">
            {preorders.map((item) => (
              <li key={item.id} className="rounded-[2rem] border border-line bg-surface p-6 sm:p-7">
                <h3 className="text-xl leading-snug">{item.name}</h3>
                <p className="mt-1 mb-6 text-sm text-soft">{item.expectedRelease ? `Expected ${formatMonth(item.expectedRelease)}` : "No release date yet"}</p>
                <PreorderProgress item={item} />
              </li>
            ))}
          </ul>
        </section>

        <section className="relative mt-16 overflow-hidden">
          <Ribbon className="pointer-events-none absolute inset-0 size-full [mask-image:linear-gradient(transparent,#000_45%)]" />
          <div className={`${wrap} relative pt-24 pb-80 text-center sm:pb-[26rem]`}>
            <h2 className="title mx-auto max-w-[13ch] text-[2.75rem] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">If you collect it, it belongs</h2>
            <p className="mx-auto mt-6 max-w-[30rem] text-lg text-balance">Start with one piece. A name and a category are all it takes, and only you can see it.</p>
            <div className="mt-8">{createVault}</div>
          </div>
        </section>
      </main>
    </div>
  );
}

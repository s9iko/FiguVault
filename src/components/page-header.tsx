import clsx from "clsx";

/** The width and side margins every page shares */
export const wrap = "mx-auto max-w-[96rem] px-4 sm:px-8 xl:px-12";
/** Page and section titles */
export const heading = "headline text-[2.75rem] sm:text-6xl xl:text-7xl";

/** Every page except the Overview, whose frame runs to the edges. */
export function Page({ children }: { children: React.ReactNode }) {
  return <div className={clsx(wrap, "pt-24 lg:pt-32")}>{children}</div>;
}

export function PageHeader({ title, detail }: { title: string; detail?: string }) {
  return (
    <header className="mb-8 lg:mb-12">
      <h1 className={clsx(heading, "wrap-break-word")}>{title}</h1>
      {detail && <p className="mt-5 max-w-[27rem] text-lg leading-snug text-soft">{detail}</p>}
    </header>
  );
}

/** A title that stays in place on the left while the page's cards pass on the right. */
export function SplitPage({ title, aside, children }: { title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Page>
      <div className="grid grid-cols-1 gap-x-12 gap-y-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="self-start lg:sticky lg:top-32">
          <h1 className={heading}>{title}</h1>
          {aside}
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </Page>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="slab flex min-h-80 flex-col items-start justify-end rounded-box p-6 sm:min-h-[26rem] sm:p-9">
      <h2 className="headline text-4xl sm:text-6xl">{title}</h2>
      <p className="mt-5 mb-8 max-w-md text-lg leading-snug text-soft">{body}</p>
      {children}
    </div>
  );
}

/** Label and value, one per line. Empty values are left out. */
export function FactList({ rows, className }: { rows: (readonly [label: string, value: string | null | undefined])[]; className?: string }) {
  return (
    <dl className={className}>
      {rows.filter(([, value]) => value).map(([label, value], index) => (
        <div key={`${label}${index}`} className="flex min-h-14 items-center justify-between gap-6 border-t border-line py-2">
          <dt className="text-soft">{label}</dt>
          <dd className="min-w-0 text-right text-lg wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

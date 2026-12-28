/** Every page except the Overview, whose stage runs to the edges. */
export function Page({ children }: { children: React.ReactNode }) {
  return <div className="px-2 pt-4 sm:px-6 lg:pt-32 xl:px-14">{children}</div>;
}

export function PageHeader({ title, detail, children }: { title: string; detail?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-5 lg:mb-12">
      <div className="min-w-0">
        <h1 className="title text-[2.75rem] wrap-break-word sm:text-6xl lg:text-7xl">{title}</h1>
        {detail && <p className="mt-3 max-w-prose text-soft">{detail}</p>}
      </div>
      {children}
    </header>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="case rounded-[2rem] px-6 py-20 text-center">
      <h2 className="text-2xl font-light tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 mb-7 max-w-sm text-soft">{body}</p>
      {children}
    </div>
  );
}

export function PageHeader({ title, detail, children }: { title: string; detail?: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {detail && <p className="mt-2 text-muted">{detail}</p>}
      </div>
      {children}
    </header>
  );
}

export function EmptyState({ title, body, children }: { title: string; body: string; children?: React.ReactNode }) {
  return (
    <div className="vitrine rounded-card px-6 py-16 text-center">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="mx-auto mt-2 mb-6 max-w-sm text-soft">{body}</p>
      {children}
    </div>
  );
}

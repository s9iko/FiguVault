"use client";

import { PageHeader } from "@/components/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { toCsv } from "@/lib/csv";
import { today } from "@/lib/dates";
import { useVault } from "@/lib/store";

function Row({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-6">
      <div className="max-w-md min-w-0">
        <h2 className="font-medium">{title}</h2>
        <p className="mt-1 text-[0.9375rem] text-muted">{body}</p>
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const { items, collections } = useVault();

  function download() {
    // The leading mark makes Excel read ₱ and accents correctly
    const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(items, collections)], { type: "text/csv;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `figuvault-${today()}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" />
      <Row title="Account" body="You're looking at sample data. Accounts arrive when the database is connected.">
        <ButtonLink href="/sign-in">See sign-in screen</ButtonLink>
      </Row>
      <Row title="Export" body="Download every item as a spreadsheet file. Photos aren't included.">
        <Button onClick={download}>Download CSV</Button>
      </Row>
    </div>
  );
}

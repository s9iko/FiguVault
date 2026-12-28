"use client";

import { CategorySheet } from "@/components/category-sheet";
import { ConfirmSheet } from "@/components/money-sheets";
import { Page, PageHeader } from "@/components/page-header";
import { Button, ButtonLink } from "@/components/ui/button";
import { toCsv } from "@/lib/csv";
import { today } from "@/lib/dates";
import { useVault } from "@/lib/store";

function Row({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-[2rem] border border-line bg-surface p-5 sm:p-7">
      <div className="max-w-md min-w-0">
        <h2 className="text-lg font-medium">{title}</h2>
        <p className="mt-1 text-[0.9375rem] text-soft">{body}</p>
      </div>
      {children}
    </section>
  );
}

export default function SettingsPage() {
  const { items, categories, ownCategories, removeCategory } = useVault();

  function download() {
    // The leading mark makes Excel read ₱ and accents correctly
    const url = URL.createObjectURL(new Blob(["\uFEFF", toCsv(items, categories)], { type: "text/csv;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `figuvault-${today()}.csv` });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <Page>
      <PageHeader title="Settings" />
      <div className="max-w-3xl space-y-2.5">
      <Row title="Account" body="You're looking at sample data. Accounts arrive when the database is connected.">
        <ButtonLink href="/sign-in">See sign-in screen</ButtonLink>
      </Row>
      <Row title="Your categories" body="Add one for anything you collect. The ready-made ones are always there too.">
        <CategorySheet trigger={<Button>New category</Button>} />
        {ownCategories.length > 0 && (
          <ul className="w-full">
            {ownCategories.map((category) => {
              const count = items.filter((item) => item.categoryId === category.id).length;
              return (
                <li key={category.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="wrap-break-word">{category.name}</h3>
                    <p className="text-sm text-soft">
                      {[`${count} ${count === 1 ? "item" : "items"}`, ...category.fields.map(({ label }) => label)].join(", ")}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <CategorySheet category={category} trigger={<Button aria-label={`Edit ${category.name}`}>Edit</Button>} />
                    <ConfirmSheet
                      trigger={<Button variant="quiet" aria-label={`Delete ${category.name}`}>Delete</Button>}
                      title="Delete this category?" action="Delete category"
                      description={count > 0 ? "Its items stay in your vault and move to Other." : `${category.name} has no items in it.`}
                      onConfirm={() => removeCategory(category.id)}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Row>
      <Row title="Export" body="Download every item as a spreadsheet file. Photos aren't included.">
        <Button onClick={download}>Download CSV</Button>
      </Row>
      </div>
    </Page>
  );
}

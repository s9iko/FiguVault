"use client";

import { useRouter } from "next/navigation";
import { ItemForm } from "@/components/item-form";
import { Page, PageHeader } from "@/components/page-header";
import { useVault } from "@/lib/store";

export default function AddPage() {
  const router = useRouter();
  const { addItem } = useVault();
  return (
    <Page>
      <PageHeader title="Add item" detail="Only a name and category are needed." />
      <ItemForm submitLabel="Save item" onSubmit={(draft, value) => router.push(`/vault/${addItem(draft, value)}`)} />
    </Page>
  );
}

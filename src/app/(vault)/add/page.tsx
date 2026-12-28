"use client";

import { useRouter } from "next/navigation";
import { ItemForm } from "@/components/item-form";
import { Page, PageHeader } from "@/components/page-header";
import { today } from "@/lib/dates";
import { addItem } from "../actions";

export default function AddPage() {
  const router = useRouter();
  return (
    <Page>
      <PageHeader title="Add item" detail="Only a name and category are needed." />
      <ItemForm submitLabel="Save item" save={(draft, value) => addItem(draft, value, today())} onSaved={(id) => router.push(`/vault/${id}`)} />
    </Page>
  );
}

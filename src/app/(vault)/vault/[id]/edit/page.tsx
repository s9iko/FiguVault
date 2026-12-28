"use client";

import { useParams, useRouter } from "next/navigation";
import { ItemForm } from "@/components/item-form";
import { ItemMissing } from "@/components/item-missing";
import { Page, PageHeader } from "@/components/page-header";
import { useVault } from "@/lib/store";
import { updateItem } from "../../../actions";

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { items } = useVault();
  const item = items.find((entry) => entry.id === id);
  if (!item) return <ItemMissing />;
  return (
    <Page>
      <PageHeader title="Edit item" detail={item.name} />
      <ItemForm
        item={item} submitLabel="Save changes"
        save={(draft) => updateItem(id, draft)} onSaved={() => router.push(`/vault/${id}`)}
      />
    </Page>
  );
}

"use client";

import { useParams, useRouter } from "next/navigation";
import { ItemForm } from "@/components/item-form";
import { ItemMissing } from "@/components/item-missing";
import { Page, PageHeader } from "@/components/page-header";
import { useVault } from "@/lib/store";

export default function EditPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { items, updateItem } = useVault();
  const item = items.find((entry) => entry.id === id);
  if (!item) return <ItemMissing />;
  return (
    <Page>
      <PageHeader title="Edit item" detail={item.name} />
      <ItemForm
        item={item} submitLabel="Save changes"
        onSubmit={(draft) => {
          updateItem(id, draft);
          router.push(`/vault/${id}`);
        }}
      />
    </Page>
  );
}

import type { Metadata } from "next";
import { Suspense } from "react";
import { VaultBrowser } from "@/components/vault-browser";

export const metadata: Metadata = { title: "Vault" };

export default function VaultPage() {
  return <Suspense><VaultBrowser /></Suspense>;
}

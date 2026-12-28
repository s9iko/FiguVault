import { VaultNav } from "@/components/nav";
import { VaultProvider } from "@/lib/store";
import { loadVault } from "@/lib/vault-data";

export default async function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider {...await loadVault()}>
      <VaultNav />
      <main className="pb-32 lg:pb-20">{children}</main>
    </VaultProvider>
  );
}

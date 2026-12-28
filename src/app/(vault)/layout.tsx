import { VaultNav } from "@/components/nav";
import { VaultProvider } from "@/lib/store";

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <VaultNav />
      <main className="pb-32 lg:pb-20">{children}</main>
    </VaultProvider>
  );
}

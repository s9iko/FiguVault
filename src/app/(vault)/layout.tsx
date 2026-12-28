import { Shell } from "@/components/shell";
import { VaultProvider } from "@/lib/store";

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <Shell>{children}</Shell>
    </VaultProvider>
  );
}

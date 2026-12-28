import { Nav } from "@/components/nav";
import { VaultProvider } from "@/lib/store";

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <Nav />
      <main className="mx-auto max-w-[96rem] px-3 pb-32 sm:px-4 lg:pt-4 lg:pb-20">{children}</main>
    </VaultProvider>
  );
}

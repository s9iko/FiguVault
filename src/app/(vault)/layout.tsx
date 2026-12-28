import { Nav } from "@/components/nav";
import { VaultProvider } from "@/lib/store";

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  return (
    <VaultProvider>
      <Nav />
      <div className="lg:pl-60">
        <main className="mx-auto max-w-6xl px-5 pt-6 pb-32 lg:px-10 lg:pt-12 lg:pb-16">{children}</main>
      </div>
    </VaultProvider>
  );
}

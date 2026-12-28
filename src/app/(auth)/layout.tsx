import Link from "next/link";
import { Wordmark } from "@/components/nav";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(60rem_30rem_at_50%_-8rem,rgb(241_237_229/0.1),transparent)] px-5 py-12">
      <main className="w-full max-w-sm">
        <Link href="/" className="mb-12 block w-fit"><Wordmark /></Link>
        {children}
        <p className="mt-10 text-sm text-muted">Preview only. Accounts aren&apos;t connected yet, so nothing you type here is saved or sent.</p>
      </main>
    </div>
  );
}

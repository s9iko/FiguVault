import Link from "next/link";
import { Wordmark } from "@/components/nav";
import { StageBand } from "@/components/stage";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh p-3 sm:p-4">
      <div className="stage-light relative grid min-h-[calc(100dvh-1.5rem)] place-items-center overflow-hidden rounded-[2rem] px-3 py-8 sm:min-h-[calc(100dvh-2rem)] sm:rounded-[2.5rem]">
        <StageBand />
        <main className="smoke [--smoke:0.88] relative w-full max-w-md rounded-[2rem] p-6 sm:p-9">
          <Link href="/" className="mb-10 block w-fit"><Wordmark /></Link>
          {children}
          <p className="mt-8 border-t border-line pt-5 text-sm text-soft">Preview only. Accounts aren&apos;t connected yet, so nothing you type here is saved or sent.</p>
        </main>
      </div>
    </div>
  );
}

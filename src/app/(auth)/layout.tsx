import { SiteNav } from "@/components/nav";
import { frame, Lineup } from "@/components/showcase";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteNav />
      <main className={`${frame} grid min-h-[calc(100svh-1.5rem)] place-items-center px-3 pt-22 pb-3 sm:pb-10`}>
        <div aria-hidden className="dots absolute inset-x-0 bottom-0 h-2/3" />
        {/* The form takes the front piece's place, with the others either side */}
        <Lineup apart className="absolute inset-x-4 bottom-0 max-lg:hidden" />
        <div className="front-card relative w-full max-w-md rounded-box p-6 sm:p-9">
          {children}
          <p className="mt-8 border-t border-line pt-5 text-sm text-soft">Preview only. Accounts aren&apos;t connected yet, so nothing you type here is saved or sent.</p>
        </div>
      </main>
    </>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { Nav } from "./nav";
import { ShowroomNav } from "./showroom/showroom-nav";

/** Pages already moved to the new look. The rest keep the old one for now. */
const redesigned = ["/", "/vault"];

export function Shell({ children }: { children: React.ReactNode }) {
  if (redesigned.includes(usePathname())) {
    return (
      <div data-look="showroom">
        <ShowroomNav />
        <main className="mx-auto max-w-[96rem] px-3 pb-32 sm:px-4 lg:pt-4 lg:pb-20">{children}</main>
      </div>
    );
  }
  return (
    <>
      <Nav />
      <div className="lg:pl-60">
        <main className="mx-auto max-w-6xl px-5 pt-6 pb-32 lg:px-10 lg:pt-12 lg:pb-16">{children}</main>
      </div>
    </>
  );
}

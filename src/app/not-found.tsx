import type { Metadata } from "next";
import { EmptyState, Page } from "@/components/page-header";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="pb-20">
      <Page>
        <EmptyState title="There's no page here" body="The address may be mistyped, or the page has moved.">
          <ButtonLink href="/">Go to FiguVault</ButtonLink>
        </EmptyState>
      </Page>
    </main>
  );
}

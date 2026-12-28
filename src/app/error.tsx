"use client";

import { useEffect } from "react";
import { EmptyState, Page } from "@/components/page-header";
import { Button } from "@/components/ui/button";

/** Shown when a page can't load, for example because the database can't be reached. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="pb-20">
      <Page>
        <EmptyState title="This page didn't load" body="Nothing you saved is lost. Check your connection and try again.">
          <Button variant="primary" onClick={() => retry()}>Try again</Button>
        </EmptyState>
      </Page>
    </main>
  );
}

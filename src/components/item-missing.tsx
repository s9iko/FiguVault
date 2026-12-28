import { EmptyState, Page } from "./page-header";
import { ButtonLink } from "./ui/button";

export function ItemMissing() {
  return (
    <Page>
      <EmptyState title="This item isn't here" body="It may have been deleted, or the sample data was reset by a page reload.">
        <ButtonLink href="/vault">Go to your vault</ButtonLink>
      </EmptyState>
    </Page>
  );
}

import { ButtonLink } from "@/components/ui/button";

/** The landing page's main action. */
export function CreateVault({ className }: { className?: string }) {
  return <ButtonLink href="/sign-up" variant="primary" forward className={className}>Create your vault</ButtonLink>;
}

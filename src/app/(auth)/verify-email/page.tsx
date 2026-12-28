import type { Metadata } from "next";
import { AuthTitle } from "@/components/auth-form";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <AuthTitle title="Check your email" body="Open the link we send you to continue. If it doesn't arrive, look in your spam folder." />
      <ButtonLink href="/sign-in" className="w-full">Back to sign in</ButtonLink>
    </>
  );
}

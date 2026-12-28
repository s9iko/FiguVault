import type { Metadata } from "next";
import { AuthTitle } from "@/components/auth-form";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <AuthTitle title="Check your email" body="Open the link we sent you in this browser to continue. If it doesn't arrive, look in your spam folder. If you already have an account, sign in instead." />
      <ButtonLink href="/sign-in" className="w-full">Back to sign in</ButtonLink>
    </>
  );
}

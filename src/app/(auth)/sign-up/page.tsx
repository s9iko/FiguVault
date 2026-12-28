import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthTitle } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <AuthTitle title="Create your vault" body="Your collection stays private to you." />
      <AuthForm fields={["username", "email", "password"]} isNew submitLabel="Create account" next="/verify-email" />
      <p className="mt-6 text-[0.9375rem] text-soft">Already have one? <Link href="/sign-in" className="py-2 text-ivory underline underline-offset-4">Sign in</Link></p>
    </>
  );
}

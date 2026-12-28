import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthTitle } from "@/components/auth-form";
import { signUp } from "../actions";

export const metadata: Metadata = { title: "Create account" };

export default function SignUpPage() {
  return (
    <>
      <AuthTitle title="Create your vault" body="Your collection stays private to you." />
      <AuthForm action={signUp} fields={["username", "email", "password"]} isNew submitLabel="Create account" />
      <p className="mt-6 text-soft">Already have one? <Link href="/sign-in" className="py-2 text-ivory underline underline-offset-4">Sign in</Link></p>
    </>
  );
}

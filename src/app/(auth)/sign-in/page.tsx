import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthTitle } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <>
      <AuthTitle title="Open your vault" body="Sign in with your email and password." />
      <AuthForm fields={["email", "password"]} submitLabel="Sign in" next="/overview" />
      <div className="mt-6 flex justify-between text-[0.9375rem]">
        <Link href="/forgot-password" className="py-2 text-soft hover:text-ivory">Forgot password?</Link>
        <Link href="/sign-up" className="py-2 text-ivory underline underline-offset-4">Create account</Link>
      </div>
    </>
  );
}

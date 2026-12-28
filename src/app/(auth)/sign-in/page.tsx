import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthTitle } from "@/components/auth-form";
import { signIn } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const { link } = await searchParams;
  return (
    <>
      <AuthTitle title="Open your vault" body="Sign in with your email and password." />
      {link === "failed" && (
        <p className="mb-6 rounded-xl border border-rim p-4 text-soft">
          That link didn&apos;t sign you in here. If you were verifying your email, sign in below. If you were resetting your password, ask for a new link and open it in this browser.
        </p>
      )}
      <AuthForm action={signIn} fields={["email", "password"]} submitLabel="Sign in" />
      <div className="mt-6 flex justify-between">
        <Link href="/forgot-password" className="py-2 text-soft hover:text-ivory">Forgot password?</Link>
        <Link href="/sign-up" className="py-2 text-ivory underline underline-offset-4">Create account</Link>
      </div>
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, AuthTitle } from "@/components/auth-form";
import { sendResetLink } from "../actions";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthTitle title="Reset your password" body="Enter your email and we'll send you a link to set a new one." />
      <AuthForm action={sendResetLink} fields={["email"]} submitLabel="Send link" />
      <Link href="/sign-in" className="mt-6 inline-block py-2 text-soft hover:text-ivory">Back to sign in</Link>
    </>
  );
}

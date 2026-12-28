import type { Metadata } from "next";
import { AuthForm, AuthTitle } from "@/components/auth-form";
import { setPassword } from "../actions";

export const metadata: Metadata = { title: "New password" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthTitle title="Set a new password" body="You'll use it the next time you sign in." />
      <AuthForm action={setPassword} fields={["password"]} isNew submitLabel="Save password" />
    </>
  );
}

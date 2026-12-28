"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { authMessage, emailRule, newPasswordRule, usernameRule, type AccountErrors, type FormState } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";

const read = (data: FormData, field: string) => String(data.get(field) ?? "");
const hasErrors = (errors: AccountErrors) => Object.values(errors).some(Boolean);

/** Where emailed links return to. Supabase only accepts addresses on its redirect list. */
const callbackUrl = async (query = "") => `${(await headers()).get("origin")}/auth/callback${query}`;

export async function signUp(_: FormState, data: FormData): Promise<FormState> {
  const username = read(data, "username").trim();
  const email = read(data, "email").trim();
  const password = read(data, "password");
  const errors = { username: usernameRule(username), email: emailRule(email), password: newPasswordRule(password) };
  if (hasErrors(errors)) return { errors };

  const supabase = await createClient();
  const { data: available, error: lookupError } = await supabase.rpc("username_available", { name: username });
  if (lookupError) return { message: authMessage(undefined) };
  if (!available) return { errors: { username: "That username is taken. Try another one." } };

  const { error } = await supabase.auth.signUp({ email, password, options: { data: { username }, emailRedirectTo: await callbackUrl() } });
  if (error) return { message: authMessage(error.code) };
  redirect("/verify-email");
}

export async function signIn(_: FormState, data: FormData): Promise<FormState> {
  const email = read(data, "email").trim();
  const password = read(data, "password");
  const errors = { email: emailRule(email), password: password ? undefined : "Enter your password." };
  if (hasErrors(errors)) return { errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error?.code === "email_not_confirmed") {
    // The first link may be lost or expired, so send another
    const { error: resendError } = await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: await callbackUrl() } });
    return {
      message: resendError
        ? "Your email isn't verified yet. Open the link we sent you when you signed up."
        : "Your email isn't verified yet. We've sent you a new link.",
    };
  }
  if (error) return { message: authMessage(error.code) };
  redirect("/overview");
}

export async function sendResetLink(_: FormState, data: FormData): Promise<FormState> {
  const email = read(data, "email").trim();
  const errors = { email: emailRule(email) };
  if (hasErrors(errors)) return { errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: await callbackUrl("?next=/reset-password") });
  if (error) return { message: authMessage(error.code) };
  redirect("/verify-email");
}

/** Works from a reset link, which signs the user in, and from Settings. */
export async function setPassword(_: FormState, data: FormData): Promise<FormState> {
  const password = read(data, "password");
  const errors = { password: newPasswordRule(password) };
  if (hasErrors(errors)) return { errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { message: authMessage(error.code) };
  redirect("/overview");
}

export async function signOut() {
  const supabase = await createClient();
  // This device only
  await supabase.auth.signOut({ scope: "local" });
  redirect("/sign-in");
}

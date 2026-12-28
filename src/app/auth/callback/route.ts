import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Emailed links land here with a one-time code, which only works in the browser that asked for the email. */
export async function GET({ nextUrl: { searchParams } }: NextRequest) {
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(searchParams.get("next") === "/reset-password" ? "/reset-password" : "/overview");
  }
  redirect("/sign-in?link=failed");
}

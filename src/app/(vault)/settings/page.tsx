import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsView } from "@/components/settings-view";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data) redirect("/sign-in");

  // Database permissions limit this to the user's own row
  const { data: profile, error } = await supabase.from("profiles").select("username").single();
  if (error) throw new Error("Could not load the profile", { cause: error });

  return <SettingsView username={profile.username} email={data.claims.email ?? ""} />;
}

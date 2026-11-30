import { redirect } from "next/navigation";
import { connection } from "next/server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    return null;
  }

  const claims = data.claims;
  const metadataName = claims.user_metadata?.full_name;
  const email = claims.email ?? "";
  const fullName =
    typeof metadataName === "string" && metadataName.trim()
      ? metadataName.trim()
      : email.split("@")[0] || "there";

  return {
    id: claims.sub,
    email,
    fullName,
  };
}

export async function requireUser(): Promise<AuthUser> {
  // Ensure the dashboard is always evaluated per request, even when Supabase
  // is not configured during a local build.
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

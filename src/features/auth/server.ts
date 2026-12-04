import { redirect } from "next/navigation";
import { connection } from "next/server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  /** Storage path in the private avatars bucket, not a public URL. */
  avatarPath: string | null;
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  // Supabase's getClaims() reads Date.now() to validate the JWT. Cache
  // Components forbids that during prerendering, so make the call request-time
  // even when this helper is used outside requireUser() (e.g. the topbar).
  await connection();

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

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("display_name, avatar_url")
    .eq("id", claims.sub)
    .maybeSingle();

  if (profileError) {
    console.error(
      `Failed to load profile for the current user: ${profileError.message}`,
    );
  }

  const profileName =
    typeof profile?.display_name === "string"
      ? profile.display_name.trim()
      : "";
  const fallbackName =
    typeof metadataName === "string" && metadataName.trim()
      ? metadataName.trim()
      : email.split("@")[0] || "there";
  const fullName = profileName || fallbackName;
  const avatarPath =
    typeof profile?.avatar_url === "string" && profile.avatar_url
      ? profile.avatar_url
      : null;

  return {
    id: claims.sub,
    email,
    fullName,
    avatarPath,
  };
}

export async function requireUser(): Promise<AuthUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

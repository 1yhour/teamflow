import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { Profile } from "./types";

const AVATARS_BUCKET = "avatars";
const AVATAR_SIGNED_URL_TTL_SECONDS = 60 * 60; // 1 hour

interface ProfileRow {
  id: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name, avatar_url, created_at, updated_at")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.error(`Failed to load profile: ${error.message}`);
    return null;
  }

  if (!data) {
    return null;
  }

  const row = data as ProfileRow;

  return {
    id: row.id,
    displayName: row.display_name,
    avatarPath: row.avatar_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createAvatarSignedUrl(
  path: string | null | undefined,
): Promise<string | null> {
  if (!path || !isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .createSignedUrl(path, AVATAR_SIGNED_URL_TTL_SECONDS);

  if (error) {
    console.error(`Failed to create avatar signed URL: ${error.message}`);
    return null;
  }

  return data.signedUrl;
}

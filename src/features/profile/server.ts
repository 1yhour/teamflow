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
  if (!path) {
    return null;
  }

  const signedUrls = await createAvatarSignedUrls([path]);
  return signedUrls.get(path) ?? null;
}

export async function createAvatarSignedUrls(
  paths: Array<string | null | undefined>,
): Promise<Map<string, string>> {
  const uniquePaths = [
    ...new Set(paths.filter((path): path is string => Boolean(path))),
  ];

  if (uniquePaths.length === 0 || !isSupabaseConfigured()) {
    return new Map();
  }

  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(AVATARS_BUCKET)
    .createSignedUrls(uniquePaths, AVATAR_SIGNED_URL_TTL_SECONDS);

  if (error) {
    console.error(`Failed to create avatar signed URLs: ${error.message}`);
    return new Map();
  }

  const signedUrls = new Map<string, string>();

  for (const item of data) {
    if (item.path && item.signedUrl) {
      signedUrls.set(item.path, item.signedUrl);
    }
  }

  return signedUrls;
}

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type { TeamSummary } from "./types";

interface TeamMembershipRow {
  role: "owner" | "member";
  joined_at: string;
  teams: {
    id: string;
    name: string;
    created_at: string;
  } | null;
}

export async function getUserTeams(userId: string): Promise<TeamSummary[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("role, joined_at, teams!inner(id, name, created_at)")
    .eq("user_id", userId)
    .order("joined_at", { ascending: false });

  if (error) {
    console.error(`Failed to load teams for the current user: ${error.message}`);
    return [];
  }

  return ((data ?? []) as unknown as TeamMembershipRow[]).flatMap((row) => {
    if (!row.teams) {
      return [];
    }

    return [
      {
        id: row.teams.id,
        name: row.teams.name,
        role: row.role,
        createdAt: row.teams.created_at,
        joinedAt: row.joined_at,
      },
    ];
  });
}

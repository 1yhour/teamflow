import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type {
  TeamAccessResult,
  TeamListResult,
  TeamSummary,
} from "./types";

interface TeamMembershipRow {
  role: "owner" | "member";
  joined_at: string;
  teams: {
    id: string;
    name: string;
    created_at: string;
  } | null;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const TEAMS_UNAVAILABLE_MESSAGE =
  "We couldn't load your teams. Check your connection and try again.";

export function isTeamId(value: string): boolean {
  return UUID_PATTERN.test(value);
}

/**
 * Loads the teams the user belongs to and preserves the difference between
 * an empty list and a failed request. Wrapped in React cache so the header
 * switcher and a page can share one query within the same request.
 */
export const getUserTeamsResult = cache(
  async (userId: string): Promise<TeamListResult> => {
    if (!isSupabaseConfigured()) {
      return {
        teams: [],
        error:
          "Teams are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from("team_members")
      .select("role, joined_at, teams!inner(id, name, created_at)")
      .eq("user_id", userId)
      .order("joined_at", { ascending: false });

    if (error) {
      console.error("Failed to load teams for the current user", {
        code: error.code,
        message: error.message,
      });

      return { teams: [], error: TEAMS_UNAVAILABLE_MESSAGE };
    }

    const teams = ((data ?? []) as unknown as TeamMembershipRow[]).flatMap(
      (row) => {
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
      },
    );

    return { teams, error: null };
  },
);

/** Convenience wrapper for callers that only need the list. */
export async function getUserTeams(userId: string): Promise<TeamSummary[]> {
  const result = await getUserTeamsResult(userId);
  return result.teams;
}

/**
 * Returns a team only when the current user's RLS-visible membership row
 * exists. A missing row means "not a member" (or no such team), which the
 * page renders as not-found. Query failures are returned separately so the
 * page can show an error state instead of a misleading 404.
 */
export async function getTeamForUser(
  teamId: string,
  userId: string,
): Promise<TeamAccessResult> {
  if (!isTeamId(teamId)) {
    return { team: null, error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      team: null,
      error:
        "This team is unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("role, joined_at, teams!inner(id, name, created_at)")
    .eq("team_id", teamId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Failed to load team membership", {
      teamId,
      code: error.code,
      message: error.message,
    });

    return {
      team: null,
      error: "We couldn't load this team. Check your connection and try again.",
    };
  }

  if (!data) {
    return { team: null, error: null };
  }

  const row = data as unknown as TeamMembershipRow;

  if (!row.teams) {
    return { team: null, error: null };
  }

  return {
    team: {
      id: row.teams.id,
      name: row.teams.name,
      role: row.role,
      createdAt: row.teams.created_at,
      joinedAt: row.joined_at,
    },
    error: null,
  };
}

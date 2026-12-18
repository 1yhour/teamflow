import { connection } from "next/server";

import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import {
  buildMyTeamsMockResult,
  createLongNameMockTeams,
  createMyTeamsMockTeams,
} from "./mock";
import type {
  MyTeamsMockState,
  MyTeamsResult,
  TeamCardSummary,
  TeamRole,
} from "./types";

const MY_TEAMS_ERROR_MESSAGE =
  "We couldn't load your teams. Check your connection and try again.";

/** Row shape of the single membership + team + member-count query. */
interface MyTeamRow {
  role: TeamRole;
  joined_at: string;
  teams: {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    members: { count: number }[] | null;
    projects: { count: number }[] | null;
  } | null;
}

/**
 * Active team first, then A-Z. The active team is the caller's newest
 * membership, which is the same team the shell treats as the current
 * workspace on the dashboard (`getUserTeamsResult` orders by joined_at desc).
 */
export function sortTeams(
  teams: TeamCardSummary[],
  activeTeamId: string | null,
): TeamCardSummary[] {
  return [...teams].sort((left, right) => {
    if (left.id === activeTeamId) {
      return -1;
    }

    if (right.id === activeTeamId) {
      return 1;
    }

    return left.name.localeCompare(right.name);
  });
}

/**
 * Single read for the My Teams screen: the caller's memberships joined with
 * their teams, plus member and project counts per team. PostgREST resolves
 * the nested aggregates in the same request, so there is no N+1. RLS on
 * `team_members` and `projects` limits rows and counts to teams the caller
 * belongs to.
 *
 * `mock` only ever arrives from a dev-only query param.
 */
export async function getMyTeamsResult(options: {
  userId: string;
  mock?: MyTeamsMockState;
}): Promise<MyTeamsResult> {
  if (options.mock === "error") {
    return { teams: [], activeTeamId: null, error: MY_TEAMS_ERROR_MESSAGE };
  }

  if (options.mock === "empty") {
    return { teams: [], activeTeamId: null, error: null };
  }

  if (options.mock === "long-name") {
    const teams = createLongNameMockTeams();
    const { activeTeamId } = buildMyTeamsMockResult(teams);

    return { teams: sortTeams(teams, activeTeamId), activeTeamId, error: null };
  }

  if (options.mock === "populated") {
    const teams = createMyTeamsMockTeams();
    const { activeTeamId } = buildMyTeamsMockResult(teams);

    return { teams: sortTeams(teams, activeTeamId), activeTeamId, error: null };
  }

  // `getClaims()` reads Date.now(), so the read must stay request-time.
  await connection();

  if (!isSupabaseConfigured()) {
    return {
      teams: [],
      activeTeamId: null,
      error:
        "Teams are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select(
      "role, joined_at, teams!inner(id, name, description, created_at, members:team_members(count), projects(count))",
    )
    .eq("user_id", options.userId)
    .order("joined_at", { ascending: false });

  if (error) {
    console.error("Failed to load the My Teams cards", {
      code: error.code,
      message: error.message,
    });

    return { teams: [], activeTeamId: null, error: MY_TEAMS_ERROR_MESSAGE };
  }

  const teams = ((data ?? []) as unknown as MyTeamRow[]).flatMap((row) => {
    if (!row.teams) {
      return [];
    }

    return [
      {
        id: row.teams.id,
        name: row.teams.name,
        description: row.teams.description,
        role: row.role,
        createdAt: row.teams.created_at,
        joinedAt: row.joined_at,
        memberCount: row.teams.members?.[0]?.count ?? 0,
        projectCount: row.teams.projects?.[0]?.count ?? 0,
      },
    ];
  });

  const activeTeamId = teams[0]?.id ?? null;

  return {
    teams: sortTeams(teams, activeTeamId),
    activeTeamId,
    error: null,
  };
}

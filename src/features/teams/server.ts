import { cache } from "react";

import { createAvatarSignedUrls } from "@/features/profile/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

import type {
  JoinTeamResult,
  TeamAccessResult,
  TeamInviteResult,
  TeamListResult,
  TeamMemberSummary,
  TeamMembersResult,
  TeamSummary,
} from "./types";

interface TeamMembershipRow {
  role: "owner" | "member";
  joined_at: string;
  teams: {
    id: string;
    name: string;
    description: string | null;
    created_at: string;
    members: { count: number }[] | null;
  } | null;
}

interface TeamMemberRow {
  user_id: string;
  role: "owner" | "member";
  joined_at: string;
  profiles: {
    display_name: string;
    email: string | null;
    avatar_url: string | null;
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
      .select(
        "role, joined_at, teams!inner(id, name, description, created_at, members:team_members(count))",
      )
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
            memberCount: row.teams.members?.[0]?.count ?? 0,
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
    .select(
      "role, joined_at, teams!inner(id, name, description, created_at, members:team_members(count))",
    )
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
      description: row.teams.description,
      role: row.role,
      createdAt: row.teams.created_at,
      joinedAt: row.joined_at,
      memberCount: row.teams.members?.[0]?.count ?? 0,
    },
    error: null,
  };
}

/**
 * Multiple team members can hold the owner role (FR-08), so ownership cannot
 * be inferred from teams.owner_id alone. Verify the membership role first,
 * then read the team row that RLS exposes to members.
 */
export async function getTeamInviteForOwner(
  teamId: string,
  userId: string,
): Promise<TeamInviteResult> {
  if (!isTeamId(teamId)) {
    return { inviteCode: null, error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      inviteCode: null,
      error:
        "The invite link is unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const { team, error: membershipError } = await getTeamForUser(teamId, userId);

  if (membershipError) {
    return { inviteCode: null, error: membershipError };
  }

  if (!team || team.role !== "owner") {
    return { inviteCode: null, error: null };
  }

  // invite_code is excluded from the authenticated column grants, so members
  // cannot read it even with a direct Data API request. The RPC re-checks
  // is_team_owner() inside the database.
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_invite_code", {
    _team_id: teamId,
  });

  if (error) {
    console.error("Failed to load a team invite code", {
      teamId,
      code: error.code,
      message: error.message,
    });

    return {
      inviteCode: null,
      error: "We couldn't load the invite link. Try again.",
    };
  }

  if (!data) {
    return { inviteCode: null, error: null };
  }

  return { inviteCode: data, error: null };
}

/**
 * Loads the member list with profile data. The team_members RLS policy limits
 * this query to teams the caller belongs to; profile rows are readable for
 * teammates through the profiles policy.
 */
export async function getTeamMembers(
  teamId: string,
): Promise<TeamMembersResult> {
  if (!isTeamId(teamId)) {
    return { members: [], error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      members: [],
      error:
        "Team members are unavailable because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select(
      "user_id, role, joined_at, profiles!inner(display_name, email, avatar_url)",
    )
    .eq("team_id", teamId);

  if (error) {
    console.error("Failed to load team members", {
      teamId,
      code: error.code,
      message: error.message,
    });

    return {
      members: [],
      error: "We couldn't load the members. Try again.",
    };
  }

  const rows = (data ?? []) as unknown as TeamMemberRow[];
  const signedAvatarUrls = await createAvatarSignedUrls(
    rows.map((row) => row.profiles?.avatar_url),
  );

  const members: TeamMemberSummary[] = rows.flatMap((row) => {
    if (!row.profiles) {
      return [];
    }

    const avatarPath = row.profiles.avatar_url;

    return [
      {
        userId: row.user_id,
        displayName: row.profiles.display_name,
        email: row.profiles.email,
        avatarUrl: avatarPath ? (signedAvatarUrls.get(avatarPath) ?? null) : null,
        role: row.role,
        joinedAt: row.joined_at,
      },
    ];
  });

  members.sort((left, right) => {
    if (left.role !== right.role) {
      return left.role === "owner" ? -1 : 1;
    }

    return (
      new Date(left.joinedAt).getTime() - new Date(right.joinedAt).getTime()
    );
  });

  return { members, error: null };
}

/**
 * Joins the current authenticated user to a team through the database RPC.
 * The function returns the team id for both new and existing members, so the
 * caller can always redirect to the team page.
 */
export async function joinTeamWithCode(code: string): Promise<JoinTeamResult> {
  const inviteCode = code.trim();

  if (!inviteCode) {
    return { teamId: null, invalidCode: true, error: null };
  }

  if (!isSupabaseConfigured()) {
    return {
      teamId: null,
      invalidCode: false,
      error:
        "We couldn't join this team because Supabase is not configured. Add the environment variables and restart the server.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("join_team", {
    _code: inviteCode,
  });

  if (error) {
    console.error("Failed to join a team with an invite code", {
      code: error.code,
      message: error.message,
    });

    if (isInvalidInviteError(error)) {
      return { teamId: null, invalidCode: true, error: null };
    }

    return {
      teamId: null,
      invalidCode: false,
      error: "We couldn't join this team. Check your connection and try again.",
    };
  }

  if (typeof data !== "string" || !isTeamId(data)) {
    console.error("join_team returned an unexpected team id", data);

    return {
      teamId: null,
      invalidCode: false,
      error: "We couldn't join this team. Please try again.",
    };
  }

  return { teamId: data, invalidCode: false, error: null };
}

function isInvalidInviteError(error: {
  code?: string;
  message?: string;
}): boolean {
  const message = error.message?.toLowerCase() ?? "";

  return (
    message.includes("invalid invite code") ||
    message.includes("no longer valid") ||
    (error.code === "P0001" && message.includes("invite"))
  );
}

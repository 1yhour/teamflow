export type TeamRole = "owner" | "member";

export interface TeamSummary {
  id: string;
  name: string;
  role: TeamRole;
  createdAt: string;
  joinedAt: string;
}

export type TeamDetail = TeamSummary;

/**
 * Row shape for the My Teams grid. `projectCount` stays 0 until the projects
 * slice ships.
 */
export interface TeamCardSummary extends TeamSummary {
  description: string | null;
  memberCount: number;
  /** TODO(projects): count projects for the team once that slice exists. */
  projectCount: number;
}

export interface TeamListResult {
  teams: TeamSummary[];
  error: string | null;
}

export interface MyTeamsResult {
  teams: TeamCardSummary[];
  activeTeamId: string | null;
  error: string | null;
}

export type MyTeamsMockState = "populated" | "empty" | "error" | "long-name";

export interface TeamAccessResult {
  team: TeamDetail | null;
  error: string | null;
}

export interface TeamInviteResult {
  inviteCode: string | null;
  error: string | null;
}

export interface JoinTeamResult {
  teamId: string | null;
  invalidCode: boolean;
  error: string | null;
}

export interface ResetInviteCodeResult {
  inviteCode: string | null;
  error: string | null;
}

export interface TeamMemberSummary {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  role: TeamRole;
  joinedAt: string;
}

export interface TeamMembersResult {
  members: TeamMemberSummary[];
  error: string | null;
}

export interface TeamMemberActionResult {
  error: string | null;
}

export interface CreateTeamState {
  formError?: string;
  fieldErrors?: {
    name?: string;
    description?: string;
  };
  /** True after the team (and its owner membership) is committed. */
  success?: boolean;
}

export const INITIAL_CREATE_TEAM_STATE: CreateTeamState = {};

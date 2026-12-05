export type TeamRole = "owner" | "member";

export interface TeamSummary {
  id: string;
  name: string;
  role: TeamRole;
  createdAt: string;
  joinedAt: string;
}

export type TeamDetail = TeamSummary;

export interface TeamListResult {
  teams: TeamSummary[];
  error: string | null;
}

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
  };
}

export const INITIAL_CREATE_TEAM_STATE: CreateTeamState = {};

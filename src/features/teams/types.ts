export type TeamRole = "owner" | "member";

export interface TeamSummary {
  id: string;
  name: string;
  role: TeamRole;
  createdAt: string;
  joinedAt: string;
  /** Includes the caller; used by the switcher and workspace sidebar. */
  memberCount: number;
}

/** Team page data. The description is only loaded on the detail route. */
export type TeamDetail = TeamSummary & {
  description: string | null;
};

/**
 * Row shape for the My Teams grid. `projectCount` stays 0 until the projects
 * slice ships.
 */
export interface TeamCardSummary extends TeamSummary {
  description: string | null;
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

/**
 * Owner-only payload for the Invite Members dialog. The origin is resolved on
 * the server so the client never had to guess a domain.
 */
export interface InviteMembersLinkResult {
  inviteCode: string | null;
  origin: string | null;
  error: string | null;
}

/** Dev-only fixtures for the Invite Members dialog states. */
export type InviteMembersMockState = "loading" | "ready" | "error";

export interface TeamMemberSummary {
  userId: string;
  displayName: string;
  /** Mirrored from auth.users; null for phone-only accounts. */
  email: string | null;
  avatarUrl: string | null;
  role: TeamRole;
  joinedAt: string;
}

/** Dev-only fixtures for the Team Members page. */
export type TeamMembersMockState =
  | "owner"
  | "member"
  | "loading"
  | "error"
  | "solo"
  | "long-name";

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

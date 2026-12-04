export type TeamRole = "owner" | "member";

export interface TeamSummary {
  id: string;
  name: string;
  role: TeamRole;
  createdAt: string;
  joinedAt: string;
}

export interface CreateTeamState {
  formError?: string;
  fieldErrors?: {
    name?: string;
  };
}

export const INITIAL_CREATE_TEAM_STATE: CreateTeamState = {};

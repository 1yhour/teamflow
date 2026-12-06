import {
  buildMyTeamsMockResult,
  createLongNameMockTeams,
  createMyTeamsMockTeams,
} from "./mock";
import type { MyTeamsMockState, MyTeamsResult, TeamCardSummary } from "./types";

const MY_TEAMS_ERROR_MESSAGE =
  "We couldn't load your teams. Check your connection and try again.";

/**
 * Active team first, then A-Z. The active team is the caller's newest
 * membership, which is the same team the shell treats as the current
 * workspace on the dashboard.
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
 * Single read for the My Teams screen.
 *
 * Phase B serves the mock fixtures so every UI state can be reviewed. Phase C
 * swaps in the real `team_members` + `teams` query.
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

  const teams =
    options.mock === "long-name" ? createLongNameMockTeams() : createMyTeamsMockTeams();
  const { activeTeamId } = buildMyTeamsMockResult(teams);

  return {
    teams: sortTeams(teams, activeTeamId),
    activeTeamId,
    error: null,
  };
}

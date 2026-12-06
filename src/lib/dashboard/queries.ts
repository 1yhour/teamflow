import { requireUser } from "@/features/auth/server";
import { getUserTeamsResult } from "@/features/teams/server";
import { getLocalDateOnly } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

import { createMockTasks, MOCK_TEAMS } from "./mock";
import { calculateDashboardStats } from "./tasks";
import type {
  DashboardData,
  DashboardMockState,
  DashboardStats,
  DashboardTeam,
} from "./types";

const DASHBOARD_ERROR_MESSAGE = "Check your connection and try again.";

function getGreetingName(fullName: string): string {
  const firstWord = fullName.trim().split(/\s+/)[0];

  return firstWord || "there";
}

function emptyStats(): DashboardStats {
  return {
    open: 0,
    inProgress: 0,
    dueThisWeek: 0,
    completed: 0,
    completedThisWeek: 0,
    overdue: 0,
  };
}

/**
 * Counts members for the teams the caller belongs to. RLS on `team_members`
 * already limits these rows to teams the caller is a member of.
 */
async function getTeamMemberCounts(
  teamIds: string[],
): Promise<{ counts: Map<string, number>; error: boolean }> {
  const counts = new Map<string, number>();

  if (teamIds.length === 0) {
    return { counts, error: false };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("team_members")
    .select("team_id")
    .in("team_id", teamIds);

  if (error) {
    console.error("Failed to load dashboard team member counts", {
      code: error.code,
      message: error.message,
    });

    return { counts, error: true };
  }

  for (const row of data ?? []) {
    counts.set(row.team_id, (counts.get(row.team_id) ?? 0) + 1);
  }

  return { counts, error: false };
}

/**
 * Single read for the dashboard screen.
 *
 * Teams, member counts, and roles come from Supabase. Tasks stay mocked until
 * the tasks slice ships (see `mock.ts`). The dev-only mock states keep the
 * original fixture teams so each UI state can be reviewed without test data.
 */
export async function getDashboardData(
  options: { mock?: DashboardMockState } = {},
): Promise<DashboardData> {
  const user = await requireUser();
  const today = getLocalDateOnly();
  const greetingName = getGreetingName(user.fullName);

  const base: DashboardData = {
    greetingName,
    today,
    teams: [],
    tasks: [],
    stats: emptyStats(),
    error: null,
  };

  if (options.mock === "error") {
    return { ...base, error: DASHBOARD_ERROR_MESSAGE };
  }

  if (options.mock === "no-teams") {
    return base;
  }

  if (options.mock === "populated" || options.mock === "empty") {
    const tasks = options.mock === "empty" ? [] : createMockTasks(today);

    return {
      ...base,
      teams: MOCK_TEAMS,
      tasks,
      stats: calculateDashboardStats(tasks, today),
    };
  }

  const { teams: teamSummaries, error: teamsError } =
    await getUserTeamsResult(user.id);

  if (teamsError) {
    return { ...base, error: DASHBOARD_ERROR_MESSAGE };
  }

  if (teamSummaries.length === 0) {
    return base;
  }

  const { counts, error: countsError } = await getTeamMemberCounts(
    teamSummaries.map((team) => team.id),
  );

  if (countsError) {
    return { ...base, error: DASHBOARD_ERROR_MESSAGE };
  }

  const teams: DashboardTeam[] = teamSummaries.map((team) => ({
    id: team.id,
    name: team.name,
    role: team.role,
    memberCount: counts.get(team.id) ?? 0,
  }));

  const tasks = createMockTasks(today);

  return {
    ...base,
    teams,
    tasks,
    stats: calculateDashboardStats(tasks, today),
  };
}

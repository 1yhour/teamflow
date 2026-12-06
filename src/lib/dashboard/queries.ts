import { requireUser } from "@/features/auth/server";
import { getLocalDateOnly } from "@/lib/dates";

import { createMockTasks, MOCK_TEAMS } from "./mock";
import { calculateDashboardStats } from "./tasks";
import type {
  DashboardData,
  DashboardMockState,
  DashboardStats,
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
 * Single read for the dashboard screen.
 *
 * Phase B keeps teams and tasks mocked so every UI state can be reviewed.
 * Phase C swaps teams/members for Supabase; tasks stay mocked until the tasks
 * slice ships (see `mock.ts`).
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

  const teams = MOCK_TEAMS;
  const tasks = options.mock === "empty" ? [] : createMockTasks(today);

  return {
    ...base,
    teams,
    tasks,
    stats: calculateDashboardStats(tasks, today),
  };
}

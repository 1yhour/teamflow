import { addDays, parseDateOnly } from "@/lib/dates";

import type {
  DashboardMockState,
  DashboardTask,
  DashboardTeam,
} from "./types";

/**
 * UI-first task fixtures. Replace with the real query once the tasks slice
 * ships:
 *   tasks where assignee_id = auth.uid()
 *   joined to projects and teams, ordered by due date.
 */
export const MOCK_TEAMS: DashboardTeam[] = [
  {
    id: "mock-team-cs401",
    name: "CS 401 Capstone",
    role: "owner",
    memberCount: 5,
  },
  {
    id: "mock-team-robotics",
    name: "Robotics Club",
    role: "member",
    memberCount: 4,
  },
  {
    id: "mock-team-habits",
    name: "Habit Hub",
    role: "member",
    memberCount: 3,
  },
];

export const DASHBOARD_MOCK_STATES = [
  "populated",
  "empty",
  "no-teams",
  "error",
] as const satisfies readonly DashboardMockState[];

export function isDashboardMockState(
  value: string | undefined,
): value is DashboardMockState {
  return (DASHBOARD_MOCK_STATES as readonly string[]).includes(value ?? "");
}

function completedAt(today: string, offset: number): string {
  return parseDateOnly(addDays(today, offset)).toISOString();
}

/**
 * Dates are generated relative to "today" so the mock keeps exercising
 * overdue, due-today, upcoming, no-date, and completed-this-week states.
 */
export function createMockTasks(today: string): DashboardTask[] {
  return [
    {
      id: "task-api-schema",
      title: "Finalize telemetry API schema",
      projectName: "Solar Telemetry App",
      teamName: "CS 401 Capstone",
      status: "in_progress",
      priority: "high",
      dueDate: addDays(today, -4),
      completedAt: null,
    },
    {
      id: "task-usability-script",
      title: "Draft usability test script",
      projectName: "Campus Navigation",
      teamName: "Robotics Club",
      status: "todo",
      priority: "high",
      dueDate: addDays(today, -2),
      completedAt: null,
    },
    {
      id: "task-stat-cards",
      title: "Wire dashboard stat cards",
      projectName: "TeamFlow",
      teamName: "CS 401 Capstone",
      status: "in_progress",
      priority: "medium",
      dueDate: today,
      completedAt: null,
    },
    {
      id: "task-sprint-backlog",
      title: "Review sprint backlog",
      projectName: "TeamFlow",
      teamName: "CS 401 Capstone",
      status: "todo",
      priority: "low",
      dueDate: addDays(today, 2),
      completedAt: null,
    },
    {
      id: "task-empty-states",
      title: "Polish empty states",
      projectName: "TeamFlow",
      teamName: "Habit Hub",
      status: "todo",
      priority: "medium",
      dueDate: addDays(today, 5),
      completedAt: null,
    },
    {
      id: "task-figma-tokens",
      title: "Sync Figma tokens",
      projectName: "TeamFlow",
      teamName: "CS 401 Capstone",
      status: "todo",
      priority: "low",
      dueDate: null,
      completedAt: null,
    },
    {
      id: "task-ci-pipeline",
      title: "Set up CI pipeline",
      projectName: "Solar Telemetry App",
      teamName: "CS 401 Capstone",
      status: "done",
      priority: "medium",
      dueDate: addDays(today, -6),
      completedAt: completedAt(today, -2),
    },
    {
      id: "task-auth-callback",
      title: "Write auth callback test",
      projectName: "TeamFlow",
      teamName: "CS 401 Capstone",
      status: "done",
      priority: "high",
      dueDate: addDays(today, -1),
      completedAt: completedAt(today, -6),
    },
  ];
}

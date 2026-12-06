import type {
  MyTeamsMockState,
  MyTeamsResult,
  TeamCardSummary,
} from "./types";

/**
 * Dev-only fixtures for the My Teams screen. Real data arrives through
 * `getMyTeamsResult`; these exist so every UI state can be reviewed without
 * seeding two accounts.
 */
export const MY_TEAMS_MOCK_STATES = [
  "populated",
  "empty",
  "error",
  "long-name",
] as const satisfies readonly MyTeamsMockState[];

export function isMyTeamsMockState(
  value: string | undefined,
): value is MyTeamsMockState {
  return (MY_TEAMS_MOCK_STATES as readonly string[]).includes(value ?? "");
}

const DAY_MS = 86_400_000;

function daysAgo(days: number): string {
  return new Date(Date.now() - days * DAY_MS).toISOString();
}

/**
 * Mirrors the Figma frame. Dates are relative to "now" so the footer keeps
 * exercising the relative-date formatter.
 */
export function createMyTeamsMockTeams(): TeamCardSummary[] {
  return [
    {
      id: "mock-team-cs401",
      name: "CS 401 Capstone",
      description: "Fall 2026 · Senior Design",
      role: "owner",
      createdAt: daysAgo(3),
      joinedAt: daysAgo(3),
      memberCount: 5,
      projectCount: 3,
    },
    {
      id: "mock-team-robotics",
      name: "Robotics Club",
      description: "Autonomous Rover Division",
      role: "member",
      createdAt: daysAgo(45),
      joinedAt: daysAgo(40),
      memberCount: 12,
      projectCount: 4,
    },
    {
      id: "mock-team-hci",
      name: "HCI Research Lab",
      description: "Campus Transit Study",
      role: "member",
      createdAt: daysAgo(96),
      joinedAt: daysAgo(90),
      memberCount: 4,
      projectCount: 2,
    },
  ];
}

/** Longest allowed name/description, to review truncation and line clamping. */
export function createLongNameMockTeams(): TeamCardSummary[] {
  return [
    {
      id: "mock-team-long",
      name: "Introduction to Human-Computer Interaction Capstone Research Laboratory",
      description:
        "A cross-disciplinary capstone team building a campus-wide accessibility study platform with a longitudinal participant survey, an interview archive, and a shared analysis workspace for the fall and spring cohorts.",
      role: "owner",
      createdAt: daysAgo(1),
      joinedAt: daysAgo(1),
      memberCount: 18,
      projectCount: 0,
    },
    ...createMyTeamsMockTeams().slice(1),
  ];
}

/**
 * Newest membership first, matching the order the shell already uses for its
 * current-team fallback (`getUserTeamsResult` orders by joined_at desc).
 */
export function buildMyTeamsMockResult(
  teams: TeamCardSummary[],
): MyTeamsResult {
  const activeTeamId = teams[0]?.id ?? null;

  return { teams, activeTeamId, error: null };
}

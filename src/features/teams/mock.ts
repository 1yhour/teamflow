import type {
  InviteMembersMockState,
  MyTeamsMockState,
  MyTeamsResult,
  TeamCardSummary,
  TeamDetail,
  TeamMemberSummary,
  TeamMembersMockState,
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

/** Dev-only Team Members fixtures, reachable with `?mock=` in development. */
export const TEAM_MEMBERS_MOCK_STATES = [
  "owner",
  "member",
  "loading",
  "error",
  "solo",
  "long-name",
] as const satisfies readonly TeamMembersMockState[];

export function isTeamMembersMockState(
  value: string | undefined,
): value is TeamMembersMockState {
  return (TEAM_MEMBERS_MOCK_STATES as readonly string[]).includes(value ?? "");
}

/** Dev-only Invite Members fixtures, reachable with `?mockInvite=` in development. */
export const INVITE_MEMBERS_MOCK_STATES = [
  "loading",
  "ready",
  "error",
] as const satisfies readonly InviteMembersMockState[];

export function isInviteMembersMockState(
  value: string | undefined,
): value is InviteMembersMockState {
  return (INVITE_MEMBERS_MOCK_STATES as readonly string[]).includes(value ?? "");
}

export interface TeamMembersMockData {
  team: TeamDetail;
  members: TeamMemberSummary[];
  viewerId: string;
}

function createMockTeam(
  overrides: Partial<TeamDetail> = {},
): TeamDetail {
  return {
    id: "mock-team-cs401",
    name: "CS 401 Capstone",
    description: "Fall 2026 · Senior Design",
    role: "owner",
    createdAt: daysAgo(120),
    joinedAt: daysAgo(96),
    memberCount: 5,
    ...overrides,
  };
}

const MOCK_MEMBERS: TeamMemberSummary[] = [
  {
    userId: "mock-user-avery",
    displayName: "Avery Chen",
    email: "avery.chen@university.edu",
    avatarUrl: null,
    role: "owner",
    joinedAt: daysAgo(96),
  },
  {
    userId: "mock-user-jordan",
    displayName: "Jordan Patel",
    email: "jordan.patel@university.edu",
    avatarUrl: null,
    role: "member",
    joinedAt: daysAgo(90),
  },
  {
    userId: "mock-user-sofia",
    displayName: "Sofia Martinez",
    email: "sofia.martinez@university.edu",
    avatarUrl: null,
    role: "member",
    joinedAt: daysAgo(88),
  },
  {
    userId: "mock-user-liam",
    displayName: "Liam O'Connor",
    email: "liam.oconnor@university.edu",
    avatarUrl: null,
    role: "member",
    joinedAt: daysAgo(74),
  },
  {
    userId: "mock-user-priya",
    displayName: "Priya Nair",
    email: "priya.nair@university.edu",
    avatarUrl: null,
    role: "member",
    joinedAt: daysAgo(61),
  },
];

export function createTeamMembersMock(
  state: Exclude<TeamMembersMockState, "loading" | "error">,
): TeamMembersMockData {
  if (state === "solo") {
    return {
      team: createMockTeam({ memberCount: 1 }),
      members: [MOCK_MEMBERS[0]],
      viewerId: MOCK_MEMBERS[0].userId,
    };
  }

  if (state === "long-name") {
    return {
      team: createMockTeam({
        name: "Introduction to Human-Computer Interaction Capstone Research Laboratory",
        description:
          "A cross-disciplinary capstone team building a campus-wide accessibility study platform with a longitudinal participant survey and interview archive.",
        memberCount: 6,
      }),
      members: [
        {
          ...MOCK_MEMBERS[0],
          displayName:
            "Alexandria Catherine Montgomery-Worthington the Third",
          email: "alexandria.montgomery-worthington@architecture.university.edu",
        },
        ...MOCK_MEMBERS.slice(1),
        {
          userId: "mock-user-noah",
          displayName: "Noah Kim",
          email: "noah.kim@university.edu",
          avatarUrl: null,
          role: "member",
          joinedAt: daysAgo(40),
        },
      ],
      viewerId: MOCK_MEMBERS[0].userId,
    };
  }

  if (state === "member") {
    return {
      team: createMockTeam({ role: "member" }),
      members: MOCK_MEMBERS,
      viewerId: MOCK_MEMBERS[1].userId,
    };
  }

  return {
    team: createMockTeam(),
    members: MOCK_MEMBERS,
    viewerId: MOCK_MEMBERS[0].userId,
  };
}

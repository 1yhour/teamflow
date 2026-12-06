export type TaskStatus = "todo" | "in_progress" | "done";
export type TaskPriority = "high" | "medium" | "low";
export type TeamRole = "owner" | "member";

export interface DashboardTask {
  id: string;
  title: string;
  projectName: string;
  teamName: string;
  status: TaskStatus;
  priority: TaskPriority;
  /** Date-only string (`YYYY-MM-DD`), never a timestamp. */
  dueDate: string | null;
  /** ISO timestamp used for the "completed this week" stat. */
  completedAt: string | null;
}

export interface DashboardTeam {
  id: string;
  name: string;
  role: TeamRole;
  memberCount: number;
}

export interface DashboardStats {
  open: number;
  inProgress: number;
  dueThisWeek: number;
  completed: number;
  completedThisWeek: number;
  overdue: number;
}

export interface DashboardData {
  greetingName: string;
  /** Today in the runtime's local timezone (`YYYY-MM-DD`). */
  today: string;
  teams: DashboardTeam[];
  tasks: DashboardTask[];
  stats: DashboardStats;
  error: string | null;
}

export type DashboardMockState = "populated" | "empty" | "no-teams" | "error";

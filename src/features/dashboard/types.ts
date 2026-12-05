export type PillTone = "primary" | "success" | "warning" | "info" | "neutral";

export interface DashboardStat {
  id: string;
  label: string;
  value: string;
  /** Small right-aligned hint shown when there is no pill. */
  meta?: string;
  pill?: { label: string; tone: PillTone };
}

export interface DashboardMilestone {
  id: string;
  title: string;
  project: string;
  assignee: string;
  dueDate: string;
  status: { label: string; tone: PillTone };
}

export interface DashboardMember {
  id: string;
  name: string;
  role: string;
  online: boolean;
  /** Soft avatar tone used in the Figma mock. */
  tone: "primary" | "neutral";
}

export interface DashboardSnapshot {
  teamName: string;
  sprint: string;
  stats: DashboardStat[];
  milestones: DashboardMilestone[];
  members: DashboardMember[];
}

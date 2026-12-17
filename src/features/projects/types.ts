export interface ProjectSummary {
  id: string;
  name: string;
  description: string | null;
  milestoneCount: number;
  createdAt: string;
}

export interface ProjectListResult {
  projects: ProjectSummary[];
  error: string | null;
}

export interface ProjectDetail {
  id: string;
  teamId: string;
  name: string;
  description: string | null;
  createdAt: string;
}

export interface ProjectDetailResult {
  project: ProjectDetail | null;
  error: string | null;
}

export interface MilestoneSummary {
  id: string;
  title: string;
  dueDate: string;
  /** Fed by task counts later; 0 until tasks are wired up (FR-14). */
  completedTaskCount: number;
  totalTaskCount: number;
}

export interface MilestoneListResult {
  milestones: MilestoneSummary[];
  error: string | null;
}

export interface MilestoneFormState {
  formError?: string;
  fieldErrors?: {
    title?: string;
    dueDate?: string;
  };
  /** True after the milestone row is committed. */
  success?: boolean;
}

export const INITIAL_MILESTONE_FORM_STATE: MilestoneFormState = {};

export interface ProjectFormState {
  formError?: string;
  fieldErrors?: {
    name?: string;
    description?: string;
  };
  /** True after the project row is committed. */
  success?: boolean;
}

/** Kept for the create flow's existing imports. */
export type CreateProjectState = ProjectFormState;

export const INITIAL_PROJECT_FORM_STATE: ProjectFormState = {};
export const INITIAL_CREATE_PROJECT_STATE = INITIAL_PROJECT_FORM_STATE;

export interface ProjectActionResult {
  error: string | null;
}

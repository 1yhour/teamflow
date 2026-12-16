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

export interface CreateProjectState {
  formError?: string;
  fieldErrors?: {
    name?: string;
    description?: string;
  };
  /** True after the project row is committed. */
  success?: boolean;
}

export const INITIAL_CREATE_PROJECT_STATE: CreateProjectState = {};

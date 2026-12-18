import type { TaskFieldErrors } from "./validation";

export interface TaskFormState {
  formError?: string;
  fieldErrors?: TaskFieldErrors;
  /** True after the task row is committed. */
  success?: boolean;
}

export const INITIAL_TASK_FORM_STATE: TaskFormState = {};

export interface TaskAssigneeOption {
  id: string;
  displayName: string;
}

export interface TaskMilestoneOption {
  id: string;
  title: string;
  dueDate: string;
}

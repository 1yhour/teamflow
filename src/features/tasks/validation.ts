import { z } from "zod";

export const TASK_TITLE_MAX_LENGTH = 120;
export const TASK_DESCRIPTION_MAX_LENGTH = 2000;
export const TASK_PRIORITY_VALUES = ["low", "medium", "high"] as const;

export type TaskPriority = (typeof TASK_PRIORITY_VALUES)[number];

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidDateOnly(value: string): boolean {
  const match = DATE_ONLY_PATTERN.exec(value);

  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export const taskFormSchema = z.object({
  title: z
    .string({ error: "Task title is required." })
    .trim()
    .min(1, { error: "Task title is required." })
    .max(TASK_TITLE_MAX_LENGTH, {
      error: `Task title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.`,
    }),
  description: z
    .string({ error: "Description must be text." })
    .trim()
    .max(TASK_DESCRIPTION_MAX_LENGTH, {
      error: `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    })
    .optional()
    .default(""),
  assigneeId: z
    .string({ error: "Choose a valid assignee." })
    .trim()
    .refine((value) => value.length === 0 || UUID_PATTERN.test(value), {
      error: "Choose a valid assignee.",
    })
    .optional()
    .default(""),
  priority: z.enum(TASK_PRIORITY_VALUES, {
    error: "Choose a valid priority.",
  }),
  dueDate: z
    .string({ error: "Enter a valid due date." })
    .trim()
    .refine((value) => value.length === 0 || isValidDateOnly(value), {
      error: "Enter a valid due date.",
    })
    .optional()
    .default(""),
  milestoneId: z
    .string({ error: "Choose a valid milestone." })
    .trim()
    .refine((value) => value.length === 0 || UUID_PATTERN.test(value), {
      error: "Choose a valid milestone.",
    })
    .optional()
    .default(""),
});

export interface TaskFieldErrors {
  title?: string;
  description?: string;
  assigneeId?: string;
  priority?: string;
  dueDate?: string;
  milestoneId?: string;
}

export function getTaskFieldErrors(error: z.ZodError): TaskFieldErrors {
  const fieldErrors: TaskFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (field === "title" && !fieldErrors.title) {
      fieldErrors.title = issue.message;
    }

    if (field === "description" && !fieldErrors.description) {
      fieldErrors.description = issue.message;
    }

    if (field === "assigneeId" && !fieldErrors.assigneeId) {
      fieldErrors.assigneeId = issue.message;
    }

    if (field === "priority" && !fieldErrors.priority) {
      fieldErrors.priority = issue.message;
    }

    if (field === "dueDate" && !fieldErrors.dueDate) {
      fieldErrors.dueDate = issue.message;
    }

    if (field === "milestoneId" && !fieldErrors.milestoneId) {
      fieldErrors.milestoneId = issue.message;
    }
  }

  return fieldErrors;
}

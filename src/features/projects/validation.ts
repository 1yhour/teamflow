import { z } from "zod";

export const PROJECT_NAME_MAX_LENGTH = 80;
export const PROJECT_DESCRIPTION_MAX_LENGTH = 500;
export const MILESTONE_TITLE_MAX_LENGTH = 80;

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

export const projectFormSchema = z.object({
  name: z
    .string({ error: "Project name is required." })
    .trim()
    .min(1, { error: "Project name is required." })
    .max(PROJECT_NAME_MAX_LENGTH, {
      error: `Project name must be ${PROJECT_NAME_MAX_LENGTH} characters or fewer.`,
    }),
  description: z
    .string({ error: "Description must be text." })
    .trim()
    .max(PROJECT_DESCRIPTION_MAX_LENGTH, {
      error: `Description must be ${PROJECT_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    })
    .optional()
    .default(""),
});

export const milestoneFormSchema = z.object({
  title: z
    .string({ error: "Milestone title is required." })
    .trim()
    .min(1, { error: "Milestone title is required." })
    .max(MILESTONE_TITLE_MAX_LENGTH, {
      error: `Milestone title must be ${MILESTONE_TITLE_MAX_LENGTH} characters or fewer.`,
    }),
  dueDate: z
    .string({ error: "Due date is required." })
    .trim()
    .min(1, { error: "Due date is required." })
    .regex(DATE_ONLY_PATTERN, { error: "Enter a valid due date." })
    .refine(isValidDateOnly, { error: "Enter a valid due date." }),
});

export interface ProjectFieldErrors {
  name?: string;
  description?: string;
}

export interface MilestoneFieldErrors {
  title?: string;
  dueDate?: string;
}

export function getProjectFieldErrors(error: z.ZodError): ProjectFieldErrors {
  const fieldErrors: ProjectFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (field === "name" && !fieldErrors.name) {
      fieldErrors.name = issue.message;
    }

    if (field === "description" && !fieldErrors.description) {
      fieldErrors.description = issue.message;
    }
  }

  return fieldErrors;
}

export function getMilestoneFieldErrors(
  error: z.ZodError,
): MilestoneFieldErrors {
  const fieldErrors: MilestoneFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];

    if (field === "title" && !fieldErrors.title) {
      fieldErrors.title = issue.message;
    }

    if (field === "dueDate" && !fieldErrors.dueDate) {
      fieldErrors.dueDate = issue.message;
    }
  }

  return fieldErrors;
}

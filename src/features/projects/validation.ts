import { z } from "zod";

export const PROJECT_NAME_MAX_LENGTH = 80;
export const PROJECT_DESCRIPTION_MAX_LENGTH = 500;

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

export interface ProjectFieldErrors {
  name?: string;
  description?: string;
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

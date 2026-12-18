"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

import { useCreateProjectDialog } from "./CreateProjectDialogProvider";

type NewProjectButtonProps = ComponentProps<typeof Button>;

/**
 * Any button that opens the shared New Project dialog. Recording the clicked
 * element lets the dialog return focus to the right trigger when it closes.
 */
export function NewProjectButton({
  onClick,
  ...props
}: NewProjectButtonProps) {
  const { openCreateProject } = useCreateProjectDialog();

  return (
    <Button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          openCreateProject(event.currentTarget);
        }
      }}
    />
  );
}

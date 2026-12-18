"use client";

import { useMemo, type RefObject } from "react";

import { renameProject } from "../actions";
import type { ProjectSummary } from "../types";
import { ProjectFormDialog } from "./ProjectFormDialog";

interface RenameProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  project: ProjectSummary;
  /** Element that opened the dialog; focus returns here when it closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
  onRenamed: () => void;
  onError: (message: string) => void;
}

export function RenameProjectDialog({
  open,
  onOpenChange,
  teamId,
  project,
  returnFocusTo,
  onRenamed,
  onError,
}: RenameProjectDialogProps) {
  const boundRenameProject = useMemo(
    () => renameProject.bind(null, teamId, project.id),
    [teamId, project.id],
  );

  return (
    <ProjectFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Rename project"
      description="Update the project name and description."
      submitLabel="Save changes"
      pendingLabel="Saving..."
      initialName={project.name}
      initialDescription={project.description ?? ""}
      action={boundRenameProject}
      returnFocusTo={returnFocusTo}
      onSaved={onRenamed}
      onError={onError}
    />
  );
}

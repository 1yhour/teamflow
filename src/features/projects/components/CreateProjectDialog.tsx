"use client";

import { useMemo, type RefObject } from "react";

import { createProject } from "../actions";
import { ProjectFormDialog } from "./ProjectFormDialog";

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  teamName: string;
  /** Element that opened the dialog; focus returns here when it closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
  onCreated: () => void;
}

export function CreateProjectDialog({
  open,
  onOpenChange,
  teamId,
  teamName,
  returnFocusTo,
  onCreated,
}: CreateProjectDialogProps) {
  const boundCreateProject = useMemo(
    () => createProject.bind(null, teamId),
    [teamId],
  );

  return (
    <ProjectFormDialog
      open={open}
      onOpenChange={onOpenChange}
      title="New project"
      description={`Add a project to ${teamName} to organize your team's work.`}
      submitLabel="Create project"
      pendingLabel="Creating..."
      action={boundCreateProject}
      returnFocusTo={returnFocusTo}
      onSaved={onCreated}
    />
  );
}

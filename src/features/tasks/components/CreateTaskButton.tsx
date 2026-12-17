"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, type ComponentProps } from "react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

import type {
  TaskAssigneeOption,
  TaskMilestoneOption,
} from "../types";
import { CreateTaskDialog } from "./CreateTaskDialog";

type CreateTaskButtonProps = Omit<
  ComponentProps<typeof Button>,
  "type" | "onClick" | "children"
> & {
  projectId: string;
  projectName: string;
  teamName: string;
  members: TaskAssigneeOption[];
  membersError: string | null;
  milestones: TaskMilestoneOption[];
};

/**
 * Page-header trigger for the Create Task dialog. Records the clicked button so
 * the dialog can return focus to it when it closes.
 */
export function CreateTaskButton({
  projectId,
  projectName,
  teamName,
  members,
  membersError,
  milestones,
  ...buttonProps
}: CreateTaskButtonProps) {
  const router = useRouter();
  const returnFocusRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);

  const handleCreated = useCallback(() => {
    setOpen(false);
    // The action revalidates the route; refresh swaps in updated project data
    // without a full page reload.
    router.refresh();
  }, [router]);

  return (
    <>
      <Button
        {...buttonProps}
        type="button"
        onClick={(event) => {
          returnFocusRef.current = event.currentTarget;
          setOpen(true);
        }}
      >
        <Plus aria-hidden="true" />
        New task
      </Button>

      <CreateTaskDialog
        open={open}
        onOpenChange={setOpen}
        projectId={projectId}
        projectName={projectName}
        teamName={teamName}
        members={members}
        membersError={membersError}
        milestones={milestones}
        returnFocusTo={returnFocusRef}
        onCreated={handleCreated}
      />
    </>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useCallback, useRef, useState, useTransition } from "react";
import { MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { deleteProject } from "../actions";
import type { ProjectSummary } from "../types";
import { RenameProjectDialog } from "./RenameProjectDialog";

interface ProjectCardActionsProps {
  teamId: string;
  project: ProjectSummary;
}

/**
 * Owner-only card menu. The server actions re-check the caller's role, so
 * hiding these controls is only a convenience, not the security boundary.
 */
export function ProjectCardActions({
  teamId,
  project,
}: ProjectCardActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dialog, setDialog] = useState<"rename" | "delete" | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, startTransition] = useTransition();

  const focusTrigger = useCallback(() => {
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }, []);

  const handleRenamed = useCallback(() => {
    setDialog(null);
    focusTrigger();
    toast({
      title: "Project renamed",
      description: "The project name and description were updated.",
    });
    router.refresh();
  }, [focusTrigger, router, toast]);

  const handleRenameError = useCallback(
    (message: string) => {
      toast({
        title: "Couldn't rename project",
        description: message,
        variant: "error",
      });
    },
    [toast],
  );

  function handleRenameOpenChange(open: boolean) {
    if (!open) {
      setDialog(null);
      focusTrigger();
    }
  }

  function handleDeleteOpenChange(open: boolean) {
    if (!open && !isDeleting) {
      setDialog(null);
      focusTrigger();
    }
  }

  function handleDelete() {
    if (isDeleting) {
      return;
    }

    setDeleteError(null);

    startTransition(async () => {
      const result = await deleteProject(teamId, project.id);

      if (result.error) {
        setDeleteError(result.error);
        toast({
          title: "Couldn't delete project",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Project deleted",
        description: `${project.name} and its milestones were deleted.`,
      });
      setDialog(null);
      router.push(`/teams/${teamId}/projects`);
      router.refresh();
    });
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          aria-label={`Project actions for ${project.name}`}
          disabled={isDeleting}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "-mt-1 -mr-2 rounded-lg text-foreground-secondary",
          )}
        >
          <MoreHorizontal aria-hidden="true" className="size-[18px]" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Project</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => setDialog("rename")}
              disabled={isDeleting}
              className="gap-2"
            >
              <Pencil aria-hidden="true" />
              Rename
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => {
                setDeleteError(null);
                setDialog("delete");
              }}
              disabled={isDeleting}
              className="gap-2"
            >
              <Trash2 aria-hidden="true" />
              Delete project
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <RenameProjectDialog
        open={dialog === "rename"}
        onOpenChange={handleRenameOpenChange}
        teamId={teamId}
        project={project}
        returnFocusTo={triggerRef}
        onRenamed={handleRenamed}
        onError={handleRenameError}
      />

      <AlertDialog
        open={dialog === "delete"}
        onOpenChange={handleDeleteOpenChange}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {project.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the project. All milestones in this
              project will be deleted. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {deleteError ? (
            <p
              role="alert"
              className="rounded-lg border border-danger-border bg-danger-soft px-3 py-2 text-[13px] leading-[18px] text-danger"
            >
              {deleteError}
            </p>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
            >
              {isDeleting ? <Spinner className="size-4" /> : null}
              {isDeleting ? "Deleting..." : "Delete project"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

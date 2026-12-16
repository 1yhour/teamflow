"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

import { deleteTeam } from "../actions";
import { TeamDialogFooter, TeamDialogHeader } from "./TeamDialogShell";

interface DeleteTeamControlProps {
  teamId: string;
  teamName: string;
}

/**
 * The only exit for a team whose sole member is its Owner: they cannot leave
 * (last Owner), be demoted, or be removed. Typing the team name makes the
 * destructive intent explicit. RLS "teams_delete_owner" is the boundary.
 */
export function DeleteTeamControl({
  teamId,
  teamName,
}: DeleteTeamControlProps) {
  const router = useRouter();
  const { toast } = useToast();
  const inputId = useId();

  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const confirmed = value.trim() === teamName;

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isPending) {
      return;
    }

    if (!nextOpen) {
      setValue("");
      setError(null);
    }

    setOpen(nextOpen);
  }

  function handleDelete() {
    if (!confirmed || isPending) {
      return;
    }

    startTransition(async () => {
      const result = await deleteTeam(teamId);

      if (result.error) {
        setError(result.error);
        return;
      }

      toast({
        title: "Team deleted",
        description: `${teamName} and its memberships were removed.`,
      });
      setOpen(false);
      setValue("");
      setError(null);
      router.push("/teams");
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            className="w-fit shrink-0"
          />
        }
      >
        <Trash2 aria-hidden="true" />
        Delete team
      </DialogTrigger>

      <DialogContent className="max-w-[480px]">
        <TeamDialogHeader
          title={`Delete ${teamName}?`}
          description="This permanently removes the team for everyone on it. This cannot be undone."
          closeDisabled={isPending}
        />

        <div className="flex flex-col gap-4 p-6">
          <div className="flex items-start gap-3 rounded-lg bg-danger-surface p-4 text-danger-strong">
            <AlertTriangle aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p className="text-body-tight">
              Memberships, projects, and tasks that belong to this team are
              deleted with it.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label
              htmlFor={inputId}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Type {teamName} to confirm
            </Label>
            <Input
              id={inputId}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError(null);
              }}
              disabled={isPending}
              autoComplete="off"
              spellCheck={false}
              aria-invalid={value.length > 0 && !confirmed}
              className="h-[38px] rounded-lg"
            />
          </div>

          {error ? (
            <p
              role="alert"
              className="text-[13px] leading-[18px] font-medium text-danger"
            >
              {error}
            </p>
          ) : null}

          <TeamDialogFooter>
            <DialogClose
              disabled={isPending}
              render={<Button type="button" variant="outline" />}
            >
              Cancel
            </DialogClose>
            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={!confirmed || isPending}
            >
              {isPending ? <Spinner className="size-4" /> : null}
              {isPending ? "Deleting…" : "Delete team"}
            </Button>
          </TeamDialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

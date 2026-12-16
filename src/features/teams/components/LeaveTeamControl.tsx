"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { LogOut } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";

import { leaveTeam } from "../actions";

interface LeaveTeamControlProps {
  teamId: string;
  teamName: string;
  /** A team must keep one Owner, so the last Owner cannot leave. */
  isLastOwner: boolean;
  memberCount: number;
}

/**
 * Self-service leave for any member. The last Owner is blocked on the server
 * by `leave_team`, so the disabled state here is only an explanation, not the
 * security boundary.
 */
export function LeaveTeamControl({
  teamId,
  teamName,
  isLastOwner,
  memberCount,
}: LeaveTeamControlProps) {
  const router = useRouter();
  const { toast } = useToast();
  const helpId = useId();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (isLastOwner) {
    return (
      <div className="flex flex-col items-start gap-1.5 sm:max-w-xs sm:items-end">
        <Button
          type="button"
          variant="outline"
          disabled
          aria-describedby={helpId}
          className="shrink-0"
        >
          <LogOut aria-hidden="true" />
          Leave team
        </Button>
        <p
          id={helpId}
          className="text-xs leading-5 text-foreground-secondary sm:text-right"
        >
          Transfer ownership first.
          {memberCount <= 1
            ? " You're the only member, so delete the team instead."
            : ""}
        </p>
      </div>
    );
  }

  function handleLeave() {
    if (isPending) {
      return;
    }

    startTransition(async () => {
      const result = await leaveTeam(teamId);

      if (result.error) {
        toast({
          title: "Couldn't leave team",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: `You left ${teamName}`,
        description: "Pick another team to continue.",
      });
      router.push("/teams");
      router.refresh();
    });
  }

  return (
    <AlertDialog open={open} onOpenChange={(next) => !isPending && setOpen(next)}>
      <AlertDialogTrigger
        render={<Button type="button" variant="outline" className="shrink-0" />}
      >
        <LogOut aria-hidden="true" />
        Leave team
      </AlertDialogTrigger>

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave {teamName}?</AlertDialogTitle>
          <AlertDialogDescription>
            You will lose access to its projects and tasks. You can rejoin only
            with a new invite link.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isPending}
            onClick={handleLeave}
          >
            {isPending ? <Spinner className="size-4" /> : null}
            {isPending ? "Leaving…" : "Leave team"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Crown, MoreHorizontal, Trash2, User } from "lucide-react";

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

import { changeTeamMemberRole, removeTeamMember } from "../actions";
import type { TeamMemberSummary, TeamRole } from "../types";

interface TeamMemberActionsProps {
  teamId: string;
  teamName: string;
  member: Pick<TeamMemberSummary, "userId" | "displayName" | "role">;
  isSelf: boolean;
  isLastOwner: boolean;
}

export function TeamMemberActions({
  teamId,
  teamName,
  member,
  isSelf,
  isLastOwner,
}: TeamMemberActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [removeOpen, setRemoveOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isOwnerRole = member.role === "owner";
  const canDemote = !(isOwnerRole && isLastOwner);
  const canRemove = !isSelf && !(isOwnerRole && isLastOwner);
  const hasActions = isOwnerRole ? canDemote || canRemove : true;

  if (!hasActions) {
    return null;
  }

  function handleRoleChange(nextRole: TeamRole) {
    if (nextRole === member.role) {
      return;
    }

    startTransition(async () => {
      const result = await changeTeamMemberRole(
        teamId,
        member.userId,
        nextRole,
      );

      if (result.error) {
        toast({
          title: "Couldn't change role",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Role updated",
        description:
          nextRole === "owner"
            ? `${member.displayName} is now an owner.`
            : `${member.displayName} is now a member.`,
      });
      router.refresh();
    });
  }

  function handleRemove() {
    startTransition(async () => {
      const result = await removeTeamMember(teamId, member.userId);
      setRemoveOpen(false);

      if (result.error) {
        toast({
          title: "Couldn't remove member",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Member removed",
        description: `${member.displayName} no longer has access to ${teamName}.`,
      });
      router.refresh();
    });
  }

  function handleRemoveOpenChange(nextOpen: boolean) {
    if (isPending) {
      return;
    }

    setRemoveOpen(nextOpen);
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Manage ${member.displayName}`}
          disabled={isPending}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "text-foreground-secondary",
          )}
        >
          <MoreHorizontal aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Manage member</DropdownMenuLabel>
            {isOwnerRole ? (
              <DropdownMenuItem
                disabled={!canDemote || isPending}
                onClick={() => handleRoleChange("member")}
                className="gap-2"
              >
                <User aria-hidden="true" />
                Make member
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                disabled={isPending}
                onClick={() => handleRoleChange("owner")}
                className="gap-2"
              >
                <Crown aria-hidden="true" />
                Make owner
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>

          {canRemove ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                disabled={isPending}
                onClick={() => setRemoveOpen(true)}
                className="gap-2"
              >
                <Trash2 aria-hidden="true" />
                Remove member
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {canRemove ? (
        <AlertDialog open={removeOpen} onOpenChange={handleRemoveOpenChange}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove member?</AlertDialogTitle>
              <AlertDialogDescription>
                {member.displayName} will lose access to {teamName}. They can
                join again with a new invite link.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                variant="destructive"
                disabled={isPending}
                onClick={handleRemove}
              >
                {isPending ? <Spinner className="size-4" /> : null}
                {isPending ? "Removing…" : "Remove member"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </>
  );
}

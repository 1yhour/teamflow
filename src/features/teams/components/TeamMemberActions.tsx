"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Crown, LogOut, MoreHorizontal, UserMinus } from "lucide-react";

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
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  changeTeamMemberRole,
  leaveTeam,
  removeTeamMember,
} from "../actions";
import type { TeamMemberSummary, TeamRole } from "../types";

type ActionMode = "manage" | "leave";
type DialogKind = "remove" | "leave" | "demote";
type PendingAction = "role" | "remove" | "leave";

interface TeamMemberActionsProps {
  teamId: string;
  teamName: string;
  member: Pick<TeamMemberSummary, "userId" | "displayName" | "role">;
  isSelf: boolean;
  viewerRole: TeamRole;
  /** Number of owners in the team, used to keep the last-owner action visible but disabled. */
  ownerCount: number;
  /**
   * `manage` is the owner-only roster on team settings. `leave` is the
   * self-service action shown on the team page. The database enforces both.
   */
  mode?: ActionMode;
}

/**
 * Row actions are a convenience layer only. The database RPCs re-check the
 * caller's role, the target membership, and the last-owner rule, so hiding an
 * item here is never the security boundary.
 */
export function TeamMemberActions({
  teamId,
  teamName,
  member,
  isSelf,
  viewerRole,
  ownerCount,
  mode = "leave",
}: TeamMemberActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(
    null,
  );
  const [isPending, startTransition] = useTransition();

  const canManage = mode === "manage" && viewerRole === "owner";
  const canLeave = mode === "leave" && isSelf;
  const isLastOwner = member.role === "owner" && ownerCount <= 1;
  // Owners may leave once another Owner remains; the database enforces it.
  const leaveDisabled = canLeave && isLastOwner;
  const canRemove =
    canManage &&
    !isSelf &&
    (member.role === "member" || ownerCount > 1);

  if (!canManage && !canLeave) {
    return null;
  }

  function focusTrigger() {
    window.requestAnimationFrame(() => triggerRef.current?.focus());
  }

  function closeDialog() {
    setDialog(null);
    focusTrigger();
  }

  function handleDialogOpenChange(open: boolean) {
    if (!open && !isPending) {
      setDialog(null);
      focusTrigger();
    }
  }

  function handleRoleChange(nextRole: string) {
    if (nextRole !== "owner" && nextRole !== "member") {
      return;
    }

    if (nextRole === member.role) {
      return;
    }

    // Demoting yourself is the only role change that needs confirmation:
    // it immediately removes your Owner access.
    if (isSelf && member.role === "owner" && nextRole === "member") {
      setDialog("demote");
      return;
    }

    setPendingAction("role");

    startTransition(async () => {
      const result = await changeTeamMemberRole(
        teamId,
        member.userId,
        nextRole,
      );

      if (result.error) {
        setPendingAction(null);
        toast({
          title: "Couldn't change role",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Role updated",
        description: `${member.displayName} is now ${
          nextRole === "owner" ? "an Owner" : "a Member"
        } of ${teamName}.`,
      });
      setPendingAction(null);
      router.refresh();
    });
  }

  function handleDemote() {
    setPendingAction("role");

    startTransition(async () => {
      const result = await changeTeamMemberRole(
        teamId,
        member.userId,
        "member",
      );

      if (result.error) {
        setPendingAction(null);
        toast({
          title: "Couldn't change role",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "You're now a Member",
        description: `You no longer have Owner permissions in ${teamName}.`,
      });
      setPendingAction(null);
      closeDialog();
      router.refresh();
    });
  }

  function handleRemove() {
    setPendingAction("remove");

    startTransition(async () => {
      const result = await removeTeamMember(teamId, member.userId);

      if (result.error) {
        setPendingAction(null);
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
      setPendingAction(null);
      closeDialog();
      router.refresh();
    });
  }

  function handleLeave() {
    setPendingAction("leave");

    startTransition(async () => {
      const result = await leaveTeam(teamId);

      if (result.error) {
        setPendingAction(null);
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
      setPendingAction(null);
      closeDialog();
      router.push("/teams");
      router.refresh();
    });
  }

  const pendingLabel =
    pendingAction === "role"
      ? "Updating…"
      : pendingAction === "remove"
        ? "Removing…"
        : "Leaving…";

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          ref={triggerRef}
          aria-label={`Actions for ${member.displayName}`}
          disabled={isPending}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon-sm" }),
            "rounded-lg text-foreground-secondary",
          )}
        >
          <MoreHorizontal aria-hidden="true" className="size-[18px]" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {canManage ? (
            <>
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {isSelf ? "Your membership" : "Manage member"}
                </DropdownMenuLabel>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger
                    disabled={isPending}
                    className="gap-2"
                  >
                    <Crown aria-hidden="true" />
                    Change role
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-40">
                    <DropdownMenuRadioGroup
                      value={member.role}
                      onValueChange={handleRoleChange}
                    >
                      <DropdownMenuRadioItem
                        value="owner"
                        disabled={isPending}
                      >
                        Owner
                      </DropdownMenuRadioItem>
                      <DropdownMenuRadioItem
                        value="member"
                        disabled={isPending || isLastOwner}
                      >
                        Member{isLastOwner ? " (last owner)" : ""}
                      </DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </DropdownMenuGroup>

              {canRemove ? (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setDialog("remove")}
                    disabled={isPending}
                    className="gap-2"
                  >
                    <UserMinus aria-hidden="true" />
                    Remove from team
                  </DropdownMenuItem>
                </>
              ) : null}
            </>
          ) : (
            <DropdownMenuGroup>
              <DropdownMenuLabel>Membership</DropdownMenuLabel>
              {leaveDisabled ? (
                <TooltipProvider delay={200}>
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <DropdownMenuItem
                          aria-disabled="true"
                          closeOnClick={false}
                          onClick={(event) => event.preventDefault()}
                          className="gap-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
                        >
                          <LogOut aria-hidden="true" />
                          Leave team
                        </DropdownMenuItem>
                      }
                    />
                    <TooltipContent side="left">
                      Promote another owner first
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ) : (
                <DropdownMenuItem
                  onClick={() => setDialog("leave")}
                  disabled={isPending}
                  className="gap-2"
                >
                  <LogOut aria-hidden="true" />
                  Leave team
                </DropdownMenuItem>
              )}
            </DropdownMenuGroup>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {canRemove ? (
        <AlertDialog
          open={dialog === "remove"}
          onOpenChange={handleDialogOpenChange}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Remove {member.displayName} from {teamName}?
              </AlertDialogTitle>
              <AlertDialogDescription>
                {member.role === "owner"
                  ? "They will lose Owner access. Another Owner will remain."
                  : "They will lose access to its projects and tasks."}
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
                {isPending ? pendingLabel : "Remove from team"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}

      {canManage && isSelf && member.role === "owner" ? (
        <AlertDialog
          open={dialog === "demote"}
          onOpenChange={handleDialogOpenChange}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Step down as Owner?</AlertDialogTitle>
              <AlertDialogDescription>
                You will become a Member of {teamName} and lose Owner
                permissions. Another Owner will remain.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
              <AlertDialogAction disabled={isPending} onClick={handleDemote}>
                {isPending ? <Spinner className="size-4" /> : null}
                {isPending ? pendingLabel : "Become a Member"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}

      {canLeave ? (
        <AlertDialog
          open={dialog === "leave"}
          onOpenChange={handleDialogOpenChange}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Leave {teamName}?</AlertDialogTitle>
              <AlertDialogDescription>
                You can rejoin only with a new invite link.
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
                {isPending ? pendingLabel : "Leave team"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </>
  );
}

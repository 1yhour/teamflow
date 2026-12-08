"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import {
  Crown,
  LogOut,
  MoreHorizontal,
  UserMinus,
} from "lucide-react";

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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import {
  leaveTeam,
  removeTeamMember,
  transferTeamOwnership,
} from "../actions";
import type { TeamMemberSummary, TeamRole } from "../types";

type DialogKind = "transfer" | "remove" | "leave";

interface TeamMemberActionsProps {
  teamId: string;
  teamName: string;
  member: Pick<TeamMemberSummary, "userId" | "displayName" | "role">;
  isSelf: boolean;
  viewerRole: TeamRole;
}

/**
 * Row actions are a convenience layer only. The database RPCs re-check the
 * caller's role, so hiding an item here is never the security boundary.
 */
export function TeamMemberActions({
  teamId,
  teamName,
  member,
  isSelf,
  viewerRole,
}: TeamMemberActionsProps) {
  const router = useRouter();
  const { toast } = useToast();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [dialog, setDialog] = useState<DialogKind | null>(null);
  const [isPending, startTransition] = useTransition();

  const canManage =
    viewerRole === "owner" && !isSelf && member.role === "member";
  const canLeave = isSelf;
  const leaveDisabled = isSelf && viewerRole === "owner";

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

  function handleTransfer() {
    startTransition(async () => {
      const result = await transferTeamOwnership(teamId, member.userId);

      if (result.error) {
        toast({
          title: "Couldn't transfer ownership",
          description: result.error,
          variant: "error",
        });
        return;
      }

      toast({
        title: "Ownership transferred",
        description: `${member.displayName} is now the owner of ${teamName}.`,
      });
      closeDialog();
      router.refresh();
    });
  }

  function handleRemove() {
    startTransition(async () => {
      const result = await removeTeamMember(teamId, member.userId);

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
      closeDialog();
      router.refresh();
    });
  }

  function handleLeave() {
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
      closeDialog();
      router.push("/teams");
      router.refresh();
    });
  }

  const pendingLabel =
    dialog === "transfer"
      ? "Transferring…"
      : dialog === "remove"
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
                <DropdownMenuLabel>Manage member</DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={() => setDialog("transfer")}
                  disabled={isPending}
                  className="gap-2"
                >
                  <Crown aria-hidden="true" />
                  Make Owner
                </DropdownMenuItem>
              </DropdownMenuGroup>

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
                      Transfer ownership first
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

      {canManage ? (
        <>
          <AlertDialog
            open={dialog === "transfer"}
            onOpenChange={handleDialogOpenChange}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Make {member.displayName} the Owner?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  You will become a Member and lose Owner permissions.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  disabled={isPending}
                  onClick={handleTransfer}
                >
                  {isPending ? <Spinner className="size-4" /> : null}
                  {isPending ? pendingLabel : "Make Owner"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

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
                  They will lose access to its projects and tasks.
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
        </>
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

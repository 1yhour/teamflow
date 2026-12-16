"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Crown } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

import { transferTeamOwnership } from "../actions";
import type { TeamMemberSummary } from "../types";
import { TeamDialogFooter, TeamDialogHeader } from "./TeamDialogShell";
import { TeamRoleBadge } from "./TeamRoleBadge";

interface TransferOwnershipControlProps {
  teamId: string;
  teamName: string;
  members: TeamMemberSummary[];
  currentUserId: string;
}

/**
 * Owner-only entry point for FR-09. The picker is a convenience: the
 * `transfer_ownership` RPC re-checks ownership, rejects a self-transfer, and
 * requires the target to be a member, so a direct call cannot bypass it.
 */
export function TransferOwnershipControl({
  teamId,
  teamName,
  members,
  currentUserId,
}: TransferOwnershipControlProps) {
  const router = useRouter();
  const { toast } = useToast();
  const groupName = useId();
  const helpId = useId();

  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const candidates = members.filter(
    (member) => member.userId !== currentUserId,
  );

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen && isPending) {
      return;
    }

    if (!nextOpen) {
      setSelectedId(null);
      setError(null);
    }

    setOpen(nextOpen);
  }

  function handleSubmit() {
    if (!selectedId || isPending) {
      return;
    }

    const target = candidates.find((member) => member.userId === selectedId);

    startTransition(async () => {
      const result = await transferTeamOwnership(teamId, selectedId);

      if (result.error) {
        setError(result.error);
        return;
      }

      toast({
        title: "Ownership transferred",
        description: `${target?.displayName ?? "The new Owner"} now owns ${teamName}. You're a Member now.`,
      });
      setOpen(false);
      setSelectedId(null);
      setError(null);
      // The caller was demoted, so the page re-renders read-only.
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button type="button" variant="outline" className="shrink-0" />}
      >
        <Crown aria-hidden="true" />
        Transfer ownership
      </DialogTrigger>

      <DialogContent className="max-w-[480px]">
        <TeamDialogHeader
          title="Transfer ownership"
          description={`Choose a member to become the Owner of ${teamName}. You'll become a Member.`}
          closeDisabled={isPending}
        />

        <div className="flex flex-col gap-4 p-6">
          {candidates.length === 0 ? (
            <p
              id={helpId}
              className="rounded-lg border border-border bg-surface-muted px-4 py-3 text-[13px] leading-[18px] text-foreground-secondary"
            >
              Invite another member first. Ownership can only be transferred to
              someone who is already on the team.
            </p>
          ) : (
            <fieldset className="flex min-w-0 flex-col gap-2">
              <legend className="text-sm leading-5 font-medium text-foreground">
                New Owner
              </legend>
              <p
                id={helpId}
                className="text-[13px] leading-[18px] text-foreground-secondary"
              >
                They get Owner access immediately and the change cannot be
                undone by a Member.
              </p>

              <div className="mt-1 flex max-h-[264px] flex-col gap-2 overflow-y-auto overscroll-contain">
                {candidates.map((member) => (
                  <label
                    key={member.userId}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors",
                      "hover:border-border-strong",
                      "has-[:checked]:border-primary has-[:checked]:bg-primary-soft",
                      "has-[:focus-visible]:border-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2",
                    )}
                  >
                    <input
                      type="radio"
                      name={groupName}
                      value={member.userId}
                      checked={selectedId === member.userId}
                      disabled={isPending}
                      onChange={() => {
                        setSelectedId(member.userId);
                        setError(null);
                      }}
                      className="sr-only"
                    />
                    <UserAvatar
                      name={member.displayName}
                      src={member.avatarUrl}
                      seed={member.userId}
                      size={32}
                      variant="soft"
                      tone={member.role === "owner" ? "primary" : "neutral"}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm leading-5 font-semibold text-foreground">
                        {member.displayName}
                      </span>
                      <span className="block truncate text-body-tight text-foreground-secondary">
                        {member.email ?? "No email"}
                      </span>
                    </span>
                    <TeamRoleBadge role={member.role} />
                  </label>
                ))}
              </div>
            </fieldset>
          )}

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
              onClick={handleSubmit}
              disabled={!selectedId || isPending}
              aria-describedby={helpId}
            >
              {isPending ? <Spinner className="size-4" /> : null}
              {isPending ? "Transferring…" : "Transfer ownership"}
            </Button>
          </TeamDialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
}

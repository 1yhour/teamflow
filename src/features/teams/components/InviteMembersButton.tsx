"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

import { useInviteMembersDialog } from "./InviteMembersDialogProvider";

type InviteMembersButtonProps = ComponentProps<typeof Button>;

/**
 * Any button that opens the shared Invite Members dialog. Recording the
 * clicked element lets the dialog return focus to the right trigger when it
 * closes, including when the dialog is opened from the solo-owner hint.
 */
export function InviteMembersButton({
  onClick,
  ...props
}: InviteMembersButtonProps) {
  const { openInviteMembers } = useInviteMembersDialog();

  return (
    <Button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          openInviteMembers(event.currentTarget);
        }
      }}
    />
  );
}

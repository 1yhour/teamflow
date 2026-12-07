"use client";

import type { ComponentProps } from "react";

import { Button } from "@/components/ui/button";

import { useCreateTeamDialog } from "./CreateTeamDialogProvider";

type CreateTeamButtonProps = ComponentProps<typeof Button>;

/**
 * Any button that opens the shared Create Team dialog. Recording the clicked
 * element lets the dialog return focus to the right trigger when it closes.
 */
export function CreateTeamButton({
  onClick,
  ...props
}: CreateTeamButtonProps) {
  const { openCreateTeam } = useCreateTeamDialog();

  return (
    <Button
      type="button"
      {...props}
      onClick={(event) => {
        onClick?.(event);

        if (!event.defaultPrevented) {
          openCreateTeam(event.currentTarget);
        }
      }}
    />
  );
}

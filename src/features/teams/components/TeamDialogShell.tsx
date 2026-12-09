"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface TeamDialogHeaderProps {
  title: ReactNode;
  description: ReactNode;
  /** Blocks the close button while a request is in flight. */
  closeDisabled?: boolean;
  /** Constrains the title/description column, e.g. to match a Figma frame. */
  contentClassName?: string;
}

/**
 * Shared dialog shell used by Create Team and Invite Members: divider under
 * the header and the 32px close control. Both dialogs must keep using this so
 * the shell stays one implementation.
 */
export function TeamDialogHeader({
  title,
  description,
  closeDisabled = false,
  contentClassName,
}: TeamDialogHeaderProps) {
  return (
    <header className="border-b border-border px-6 pt-5 pb-5">
      <div className="flex items-start justify-between gap-4">
        <div className={cn("min-w-0 flex-1 space-y-1", contentClassName)}>
          <DialogTitle className="text-xl leading-7 font-semibold tracking-[-0.3px] text-foreground">
            {title}
          </DialogTitle>
          <DialogDescription className="text-[13px] leading-[18px] text-foreground-secondary">
            {description}
          </DialogDescription>
        </div>

        <DialogClose
          aria-label="Close dialog"
          disabled={closeDisabled}
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="size-8 shrink-0 rounded-lg text-foreground-secondary"
            />
          }
        >
          <X aria-hidden="true" className="size-5" />
        </DialogClose>
      </div>
    </header>
  );
}

interface TeamDialogFooterProps {
  children: ReactNode;
  /** `muted` adds the gray footer bar used by the Invite Members dialog. */
  variant?: "plain" | "muted";
  className?: string;
}

export function TeamDialogFooter({
  children,
  variant = "plain",
  className,
}: TeamDialogFooterProps) {
  if (variant === "muted") {
    return (
      <footer
        className={cn(
          "border-t border-border bg-background px-6 pt-[17px] pb-4",
          className,
        )}
      >
        <div className="flex flex-wrap items-center justify-end gap-3">
          {children}
        </div>
      </footer>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-nowrap items-center justify-end gap-3 pt-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

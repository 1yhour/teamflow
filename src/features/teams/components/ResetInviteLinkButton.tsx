"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { RefreshCw } from "lucide-react";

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
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

import { resetInviteCode } from "../actions";

export function ResetInviteLinkButton({ teamId }: { teamId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleOpen() {
    setError(null);
    setSuccess(false);
    setOpen(true);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (isPending) {
      return;
    }

    setOpen(nextOpen);

    if (!nextOpen) {
      setError(null);
    }
  }

  function handleReset() {
    setError(null);

    startTransition(async () => {
      const result = await resetInviteCode(teamId);

      if (result.error) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        variant="outline"
        onClick={handleOpen}
        disabled={isPending}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <RefreshCw aria-hidden="true" className="size-4" />
        Reset link
      </Button>

      {success ? (
        <p role="status" className="text-xs leading-5 text-primary">
          Invite link reset. The old link no longer works.
        </p>
      ) : null}

      <AlertDialog open={open} onOpenChange={handleOpenChange}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset invite link?</AlertDialogTitle>
            <AlertDialogDescription>
              The old link will stop working immediately. Anyone who has not
              joined yet will need the new link.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {error ? (
            <p role="alert" className="text-sm leading-5 text-destructive">
              {error}
            </p>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isPending}
              onClick={handleReset}
            >
              {isPending ? <Spinner className="size-4" /> : null}
              {isPending ? "Resetting…" : "Reset link"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

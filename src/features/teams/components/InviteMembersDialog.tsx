"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type RefObject,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Info,
  RefreshCw,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

import { getInviteMembersLink, resetInviteCode } from "../actions";
import { buildInviteUrl } from "../invite";
import type { InviteMembersMockState } from "../types";
import { TeamDialogFooter, TeamDialogHeader } from "./TeamDialogShell";

// Dev-only fixtures for `?mockInvite=`. Tiny local values keep the member mock
// data in mock.ts out of the client bundle; the page only passes the state.
const MOCK_ORIGIN = "https://teamflow.uni.edu";
const MOCK_CODE = "cs401-8f92a";
const MOCK_RESET_CODE = "cs401-4b21d";

type LinkState =
  | { status: "loading" }
  | { status: "ready"; inviteCode: string; origin: string }
  | { status: "error"; message: string };

const MOCK_ERROR_MESSAGE =
  "We couldn't load the invite link. Check your connection and try again.";

function getInitialLinkState(mock?: InviteMembersMockState): LinkState {
  if (mock === "ready") {
    return { status: "ready", inviteCode: MOCK_CODE, origin: MOCK_ORIGIN };
  }

  if (mock === "error") {
    return { status: "error", message: MOCK_ERROR_MESSAGE };
  }

  return { status: "loading" };
}

interface InviteMembersDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teamId: string;
  teamName: string;
  /** Element that opened the dialog; focus returns here when it closes. */
  returnFocusTo: RefObject<HTMLElement | null>;
  /** Dev-only state switch, set from `?mockInvite=`. */
  mock?: InviteMembersMockState;
}

export function InviteMembersDialog({
  open,
  onOpenChange,
  teamId,
  teamName,
  returnFocusTo,
  mock,
}: InviteMembersDialogProps) {
  const router = useRouter();
  const baseId = useId();
  const linkInputId = `${baseId}-invite-link`;
  const panelId = `${baseId}-reset-panel`;
  const panelTitleId = `${baseId}-reset-title`;
  const inputRef = useRef<HTMLInputElement>(null);
  const resetButtonRef = useRef<HTMLButtonElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const panelWasOpenRef = useRef(false);

  const [link, setLink] = useState<LinkState>(() =>
    getInitialLinkState(mock),
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [isLoading, startLoading] = useTransition();
  const [isResetting, startResetting] = useTransition();

  const inviteUrl =
    link.status === "ready"
      ? buildInviteUrl(link.origin, link.inviteCode)
      : "";

  function clearCopyTimer() {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }

  // Load on open so the loading/error states are real. State is reset when the
  // dialog closes, so this effect only has to handle the loading branch. The
  // dev mocks short-circuit the server action.
  useEffect(() => {
    if (!open || mock === "ready") {
      return;
    }

    if (link.status !== "loading") {
      return;
    }

    let active = true;

    // Both dev states start as loading after a retry, so the inline retry
    // control can demonstrate recovery without hitting the server.
    if (mock === "loading" || mock === "error") {
      const timer = window.setTimeout(() => {
        if (active) {
          setLink(getInitialLinkState("ready"));
        }
      }, 1_200);

      return () => {
        active = false;
        window.clearTimeout(timer);
      };
    }

    startLoading(async () => {
      const result = await getInviteMembersLink(teamId);

      if (!active) {
        return;
      }

      if (result.error || !result.inviteCode || !result.origin) {
        setLink({
          status: "error",
          message: result.error ?? MOCK_ERROR_MESSAGE,
        });
        return;
      }

      setLink({
        status: "ready",
        inviteCode: result.inviteCode,
        origin: result.origin,
      });
    });

    return () => {
      active = false;
    };
  }, [open, teamId, mock, link.status]);

  // The safe default when the inline confirmation opens.
  useEffect(() => {
    if (!panelOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() =>
      cancelButtonRef.current?.focus(),
    );

    return () => window.cancelAnimationFrame(frame);
  }, [panelOpen]);

  // Cancel/Esc close the panel but keep the dialog open. Return focus to the
  // now-enabled Reset link button. Skip this when the whole dialog closes so
  // the dialog's finalFocus can return focus to the original trigger.
  useEffect(() => {
    if (panelWasOpenRef.current && !panelOpen && open) {
      resetButtonRef.current?.focus();
    }

    panelWasOpenRef.current = panelOpen;
  }, [panelOpen, open]);

  useEffect(() => {
    return () => clearCopyTimer();
  }, []);

  async function handleCopy() {
    if (link.status !== "ready") {
      return;
    }

    setCopyError(null);

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }

      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      clearCopyTimer();
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 2_000);
    } catch {
      setCopied(false);
      setCopyError(
        "Couldn't copy. Select the link and copy it manually.",
      );

      const input = inputRef.current;

      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  function handleOpenPanel() {
    if (link.status !== "ready" || isResetting) {
      return;
    }

    setResetError(null);
    setResetSuccess(false);
    setPanelOpen(true);
  }

  function handleClosePanel() {
    if (isResetting) {
      return;
    }

    setPanelOpen(false);
    setResetError(null);
  }

  function handleConfirmReset() {
    if (link.status !== "ready" || isResetting) {
      return;
    }

    const { origin } = link;
    setResetError(null);

    startResetting(async () => {
      if (mock) {
        await new Promise((resolve) => window.setTimeout(resolve, 800));
        setLink({
          status: "ready",
          inviteCode: MOCK_RESET_CODE,
          origin,
        });
        setPanelOpen(false);
        setResetSuccess(true);
        return;
      }

      const result = await resetInviteCode(teamId);

      if (result.error) {
        setResetError(result.error);
        return;
      }

      if (!result.inviteCode) {
        setResetError("We couldn't reset the invite link. Please try again.");
        return;
      }

      setLink({
        status: "ready",
        inviteCode: result.inviteCode,
        origin,
      });
      setPanelOpen(false);
      setResetSuccess(true);
      router.refresh();
    });
  }

  function handleOpenChange(
    nextOpen: boolean,
    details?: { reason?: string; cancel?: () => void },
  ) {
    if (!nextOpen) {
      // Never close with a reset in flight: the caller could lose the result.
      if (isResetting) {
        details?.cancel?.();
        return;
      }

      // Esc closes the inline panel first, then the dialog.
      if (panelOpen && details?.reason === "escape-key") {
        details.cancel?.();
        handleClosePanel();
        return;
      }

      setPanelOpen(false);
      setResetError(null);
      setResetSuccess(false);
      setCopied(false);
      setCopyError(null);
      setLink(getInitialLinkState(mock));
      clearCopyTimer();
    }

    onOpenChange(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-[512px]"
        finalFocus={() => {
          const element = returnFocusTo.current;

          return element?.isConnected ? element : true;
        }}
      >
        <TeamDialogHeader
          title="Invite Members"
          description={`Share this link with classmates to add them to ${teamName}.`}
          closeDisabled={isResetting}
        />

        <div className="flex flex-col gap-5 p-6">
          <div className="flex items-start gap-3 rounded-lg bg-info-surface p-4 text-info-strong">
            <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p className="text-body-tight">
              Anyone logged in to TeamFlow with this link can join{" "}
              <strong className="font-semibold">{teamName}</strong> as a{" "}
              <strong className="font-semibold">Member</strong>.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label
              htmlFor={link.status === "ready" ? linkInputId : undefined}
              className="text-sm leading-5 font-medium text-foreground"
            >
              Team invite link
            </Label>

            {link.status === "loading" ? (
              <p role="status" className="sr-only">
                Loading invite link
              </p>
            ) : null}

            <div className="flex flex-col gap-2 min-[420px]:flex-row min-[420px]:items-center">
              {link.status === "loading" ? (
                <Skeleton
                  aria-hidden="true"
                  className="h-[38px] w-full rounded-lg"
                />
              ) : link.status === "error" ? (
                <div
                  role="alert"
                  className="flex min-h-[38px] w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-lg border border-danger-border bg-card px-[13px] py-2 text-[13px] leading-[18px] text-danger"
                >
                  <AlertCircle aria-hidden="true" className="size-4 shrink-0" />
                  <span className="min-w-0 flex-1">{link.message}</span>
                  <Button
                    type="button"
                    variant="link"
                    size="xs"
                    disabled={isLoading}
                    onClick={() => setLink({ status: "loading" })}
                    className="h-auto px-0 text-xs"
                  >
                    Try again
                  </Button>
                </div>
              ) : (
                <Input
                  ref={inputRef}
                  id={linkInputId}
                  readOnly
                  value={inviteUrl}
                  spellCheck={false}
                  autoComplete="off"
                  onFocus={(event) => event.currentTarget.select()}
                  onClick={(event) => event.currentTarget.select()}
                  className="h-[38px] w-full rounded-lg border-input bg-background px-[13px] text-[13px] text-foreground md:text-[13px]"
                />
              )}

              <Button
                type="button"
                onClick={handleCopy}
                disabled={link.status !== "ready"}
                className="h-9 w-full shrink-0 gap-2 rounded-lg px-4 text-xs tracking-[0.1px] [&_svg]:size-4 min-[420px]:w-auto"
              >
                {copied ? (
                  <Check aria-hidden="true" />
                ) : (
                  <Copy aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy link"}
              </Button>
            </div>

            <p aria-live="polite" className="sr-only">
              {copied ? "Invite link copied." : ""}
            </p>

            {copyError ? (
              <p
                role="alert"
                className="text-[13px] leading-[18px] text-danger"
              >
                {copyError}
              </p>
            ) : null}
          </div>

          <div className="border-t border-border pt-4">
            {resetSuccess ? (
              <p
                role="status"
                className="mb-3 rounded-lg bg-success-soft px-3 py-2 text-[13px] leading-[18px] text-success-strong"
              >
                New link created. The old link no longer works.
              </p>
            ) : null}

            <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
              <div className="min-w-0">
                <h3 className="text-sm leading-5 font-medium text-foreground">
                  Reset invite link
                </h3>
                <p className="mt-1 text-[13px] leading-[18px] text-foreground-secondary">
                  Generate a new link if the current one was shared widely.
                </p>
              </div>

              <button
                ref={resetButtonRef}
                type="button"
                onClick={handleOpenPanel}
                disabled={link.status !== "ready" || panelOpen}
                aria-expanded={panelOpen}
                aria-controls={panelId}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "h-9 shrink-0 gap-1 self-start rounded-lg bg-card px-[13px] text-xs tracking-[0.1px] min-[420px]:self-auto",
                )}
              >
                <RefreshCw aria-hidden="true" className="size-4" />
                Reset link
              </button>
            </div>

            {panelOpen ? (
              <div
                id={panelId}
                role="group"
                aria-labelledby={panelTitleId}
                className="mt-4 rounded-xl border border-border bg-warning-surface p-[17px]"
              >
                <div className="flex items-start gap-3">
                  <AlertTriangle
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-due-today"
                  />
                  <div className="min-w-0 space-y-1">
                    <div role="alert" className="space-y-1">
                      <p
                        id={panelTitleId}
                        className="text-sm leading-5 font-semibold text-warning-strong"
                      >
                        Reset invite link?
                      </p>
                      <p className="text-[13px] leading-[18px] text-warning-strong">
                        Your previous invite link will immediately become
                        invalid and classmates can no longer use it to join.
                      </p>
                    </div>

                    {resetError ? (
                      <p
                        role="alert"
                        className="text-[13px] leading-[18px] font-medium text-danger-strong"
                      >
                        {resetError}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                  <button
                    ref={cancelButtonRef}
                    type="button"
                    onClick={handleClosePanel}
                    disabled={isResetting}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "h-8 rounded-lg bg-card px-[13px] text-xs tracking-[0.1px]",
                    )}
                  >
                    Cancel
                  </button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleConfirmReset}
                    disabled={isResetting}
                    className="h-8 gap-1.5 rounded-lg px-3 text-xs tracking-[0.1px]"
                  >
                    {isResetting ? (
                      <Spinner aria-hidden="true" className="size-4" />
                    ) : null}
                    {isResetting ? "Resetting..." : "Confirm reset"}
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <TeamDialogFooter variant="muted">
          <DialogClose
            disabled={isResetting}
            render={
              <Button
                type="button"
                variant="outline"
                className="h-[38px] rounded-lg bg-card px-[17px]"
              />
            }
          >
            Done
          </DialogClose>
        </TeamDialogFooter>
      </DialogContent>
    </Dialog>
  );
}

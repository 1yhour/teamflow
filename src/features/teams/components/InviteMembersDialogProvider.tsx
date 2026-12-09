"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type { InviteMembersMockState } from "../types";
import { InviteMembersDialog } from "./InviteMembersDialog";

interface InviteMembersDialogContextValue {
  /** Opens the shared Invite Members dialog, optionally returning focus to an element. */
  openInviteMembers: (returnFocusTo?: HTMLElement | null) => void;
}

const InviteMembersDialogContext =
  createContext<InviteMembersDialogContextValue | null>(null);

export function useInviteMembersDialog(): InviteMembersDialogContextValue {
  const context = useContext(InviteMembersDialogContext);

  if (!context) {
    throw new Error(
      "useInviteMembersDialog must be used inside InviteMembersDialogProvider.",
    );
  }

  return context;
}

/**
 * Mounts exactly one Invite Members dialog per team page. The Team Members
 * header, the solo-owner hint, and the settings card all open this instance,
 * so there is only one invite-link implementation.
 */
export function InviteMembersDialogProvider({
  children,
  teamId,
  teamName,
  mock,
}: {
  children: ReactNode;
  teamId: string;
  teamName: string;
  /** Dev-only state switch, set from `?mockInvite=`. */
  mock?: InviteMembersMockState;
}) {
  const [open, setOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openInviteMembers = useCallback(
    (returnFocusTo?: HTMLElement | null) => {
      returnFocusRef.current =
        returnFocusTo ??
        (document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null);
      setOpen(true);
    },
    [],
  );

  const value = useMemo(() => ({ openInviteMembers }), [openInviteMembers]);

  return (
    <InviteMembersDialogContext.Provider value={value}>
      {children}
      <InviteMembersDialog
        open={open}
        onOpenChange={setOpen}
        teamId={teamId}
        teamName={teamName}
        returnFocusTo={returnFocusRef}
        mock={mock}
      />
    </InviteMembersDialogContext.Provider>
  );
}

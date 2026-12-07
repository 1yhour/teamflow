"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { CreateTeamDialog } from "./CreateTeamDialog";

interface CreateTeamDialogContextValue {
  /** Opens the shared Create Team dialog, optionally returning focus to an element. */
  openCreateTeam: (returnFocusTo?: HTMLElement | null) => void;
}

const CreateTeamDialogContext =
  createContext<CreateTeamDialogContextValue | null>(null);

export function useCreateTeamDialog(): CreateTeamDialogContextValue {
  const context = useContext(CreateTeamDialogContext);

  if (!context) {
    throw new Error(
      "useCreateTeamDialog must be used inside CreateTeamDialogProvider.",
    );
  }

  return context;
}

/**
 * Mounts exactly one Create Team dialog for the dashboard shell. Every entry
 * point (page header, empty states, team switcher) opens this instance, so the
 * form state is always fresh and there is only one create-team implementation.
 */
export function CreateTeamDialogProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openCreateTeam = useCallback((returnFocusTo?: HTMLElement | null) => {
    returnFocusRef.current =
      returnFocusTo ??
      (document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null);
    setOpen(true);
  }, []);

  const handleCreated = useCallback(() => {
    setOpen(false);
    // The action revalidates the server data; refresh swaps the new team into
    // the My Teams grid and the sidebar counts without a page reload.
    router.refresh();
  }, [router]);

  const value = useMemo(() => ({ openCreateTeam }), [openCreateTeam]);

  return (
    <CreateTeamDialogContext.Provider value={value}>
      {children}
      <CreateTeamDialog
        open={open}
        onOpenChange={setOpen}
        returnFocusTo={returnFocusRef}
        onCreated={handleCreated}
      />
    </CreateTeamDialogContext.Provider>
  );
}

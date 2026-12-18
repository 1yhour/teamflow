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

import { CreateProjectDialog } from "./CreateProjectDialog";

interface CreateProjectDialogContextValue {
  /** Opens the shared New Project dialog, optionally returning focus to an element. */
  openCreateProject: (returnFocusTo?: HTMLElement | null) => void;
}

const CreateProjectDialogContext =
  createContext<CreateProjectDialogContextValue | null>(null);

export function useCreateProjectDialog(): CreateProjectDialogContextValue {
  const context = useContext(CreateProjectDialogContext);

  if (!context) {
    throw new Error(
      "useCreateProjectDialog must be used inside CreateProjectDialogProvider.",
    );
  }

  return context;
}

/**
 * Mounts one New Project dialog for the team projects page. Both the page
 * header and the owner empty state open this same instance.
 */
export function CreateProjectDialogProvider({
  children,
  teamId,
  teamName,
}: {
  children: ReactNode;
  teamId: string;
  teamName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openCreateProject = useCallback(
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

  const handleCreated = useCallback(() => {
    setOpen(false);
    // The action revalidates the projects data; refresh swaps the new card in
    // without a full page reload.
    router.refresh();
  }, [router]);

  const value = useMemo(() => ({ openCreateProject }), [openCreateProject]);

  return (
    <CreateProjectDialogContext.Provider value={value}>
      {children}
      <CreateProjectDialog
        open={open}
        onOpenChange={setOpen}
        teamId={teamId}
        teamName={teamName}
        returnFocusTo={returnFocusRef}
        onCreated={handleCreated}
      />
    </CreateProjectDialogContext.Provider>
  );
}

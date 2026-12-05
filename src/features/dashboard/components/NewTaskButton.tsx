"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

/** Keeps the Figma primary action in place until tasks ship. */
export function NewTaskButton() {
  const { toast } = useToast();

  return (
    <Button
      type="button"
      onClick={() =>
        toast({
          title: "Task creation is coming soon",
          description:
            "Projects and tasks are the next milestone after the app shell.",
        })
      }
    >
      <Plus aria-hidden="true" />
      New task
    </Button>
  );
}

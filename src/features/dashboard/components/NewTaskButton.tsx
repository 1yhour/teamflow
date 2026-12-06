"use client";

import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/**
 * Keeps the Figma primary action in place until tasks ship. `aria-disabled`
 * (not `disabled`) keeps the control focusable so keyboard users can discover
 * the tooltip; the click is still blocked.
 *
 * TODO(FR-15): open the task composer once the tasks slice exists.
 */
export function NewTaskButton() {
  return (
    <TooltipProvider delay={200}>
      <Tooltip>
        <TooltipTrigger render={<span className="inline-flex" />}>
          <Button
            type="button"
            aria-disabled="true"
            onClick={(event) => event.preventDefault()}
            className="h-9 rounded-lg px-4"
          >
            <Plus aria-hidden="true" className="size-[18px]" />
            New Task
          </Button>
        </TooltipTrigger>
        <TooltipContent>Task creation is coming soon (FR-15).</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

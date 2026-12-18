"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { RotateCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProjectsRetryButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      onClick={() => startTransition(() => router.refresh())}
      disabled={isPending}
      className="rounded-lg"
    >
      <RotateCw
        aria-hidden="true"
        className={cn(isPending && "animate-spin")}
      />
      {isPending ? "Retrying..." : "Try again"}
    </Button>
  );
}

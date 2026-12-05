import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface PageBodyProps {
  children: ReactNode;
  /** `narrow` keeps settings-style forms at a readable width. */
  size?: "wide" | "narrow";
  className?: string;
}

export function PageBody({
  children,
  size = "wide",
  className,
}: PageBodyProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 py-8 sm:px-6 lg:px-8",
        size === "narrow" ? "max-w-3xl" : "max-w-7xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

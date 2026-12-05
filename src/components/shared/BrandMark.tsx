import Link from "next/link";
import { LayoutGrid } from "lucide-react";

import { cn } from "@/lib/utils";

interface BrandMarkProps {
  href?: string;
  inverted?: boolean;
  compact?: boolean;
  variant?: "default" | "sidebar";
}

export function BrandMark({
  href = "/",
  inverted = false,
  compact = false,
  variant = "default",
}: BrandMarkProps) {
  const isSidebar = variant === "sidebar";

  return (
    <Link
      href={href}
      aria-label="TeamFlow"
      className={cn(
        "inline-flex items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        isSidebar ? "gap-2" : "gap-2.5",
      )}
    >
      {isSidebar ? (
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-on-primary">
          <LayoutGrid aria-hidden="true" className="size-4" />
        </span>
      ) : (
        <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm shadow-indigo-600/25">
          TF
        </span>
      )}
      <span
        className={cn(
          "font-semibold tracking-tight",
          isSidebar ? "text-base text-foreground" : "text-lg",
          !isSidebar && (inverted ? "text-white" : "text-slate-900"),
          compact && "hidden sm:inline",
        )}
      >
        TeamFlow
      </span>
    </Link>
  );
}

import { cn } from "@/lib/utils";

interface MilestoneProgressProps {
  completed: number;
  total: number;
  className?: string;
}

/**
 * Shows task completion for a milestone as "completed/total". The counts are
 * passed in as props so task queries can replace the temporary 0/0 later
 * without changing this component (FR-14).
 */
export function MilestoneProgress({
  completed,
  total,
  className,
}: MilestoneProgressProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(Math.max(0, completed), safeTotal);
  const percentage =
    safeTotal > 0 ? Math.round((safeCompleted / safeTotal) * 100) : 0;

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div
        role="progressbar"
        aria-label="Milestone progress"
        aria-valuemin={0}
        aria-valuemax={safeTotal}
        aria-valuenow={safeCompleted}
        aria-valuetext={`${safeCompleted} of ${safeTotal} tasks completed`}
        className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-surface-muted"
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="shrink-0 text-xs leading-4 font-medium tracking-[0.1px] text-foreground-strong-secondary tabular-nums">
        {safeCompleted}/{safeTotal}
      </span>
    </div>
  );
}

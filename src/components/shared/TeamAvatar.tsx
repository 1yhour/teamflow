import { cn } from "@/lib/utils";

/**
 * Short team badge used by the switcher. Prefers a letter + digit ("C4" for
 * "CS 401 Capstone") and falls back to two letters when the name has no digit.
 */
export function getTeamInitials(name: string): string {
  const trimmed = name.trim();

  if (!trimmed) {
    return "TF";
  }

  const letters = trimmed.match(/[a-z]/gi) ?? [];
  const digits = trimmed.match(/\d/g) ?? [];
  const first = letters[0] ?? "T";
  const second = digits[0] ?? letters[1] ?? "F";

  return `${first}${second}`.toUpperCase();
}

interface TeamAvatarProps {
  name: string;
  className?: string;
}

export function TeamAvatar({ name, className }: TeamAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-medium text-on-primary",
        className,
      )}
    >
      {getTeamInitials(name)}
    </span>
  );
}

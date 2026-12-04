import Link from "next/link";

interface BrandMarkProps {
  href?: string;
  inverted?: boolean;
  compact?: boolean;
}

export function BrandMark({
  href = "/",
  inverted = false,
  compact = false,
}: BrandMarkProps) {
  return (
    <Link
      href={href}
      aria-label="TeamFlow"
      className="inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm shadow-indigo-600/25">
        TF
      </span>
      <span
        className={`text-lg font-semibold tracking-tight ${
          inverted ? "text-white" : "text-slate-900"
        } ${compact ? "hidden sm:inline" : ""}`}
      >
        TeamFlow
      </span>
    </Link>
  );
}

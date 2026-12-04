import Link from "next/link";
import { SearchX } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function TeamNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <SearchX aria-hidden="true" className="size-6" />
      </span>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Team not found
        </h1>
        <p className="text-sm leading-6 text-foreground-secondary">
          This team doesn&apos;t exist, or you don&apos;t have access to it.
        </p>
      </div>
      <Link href="/teams" className={buttonVariants()}>
        Back to teams
      </Link>
    </div>
  );
}

import Link from "next/link";
import { SearchX } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-5 px-4 py-16 text-center sm:px-6 lg:px-8">
      <span className="flex size-12 items-center justify-center rounded-full bg-primary-soft text-primary">
        <SearchX aria-hidden="true" className="size-6" />
      </span>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Project not found
        </h1>
        <p className="text-sm leading-6 text-foreground-secondary">
          This project doesn&apos;t exist, or it belongs to another team.
        </p>
      </div>
      <Link href="/teams" className={buttonVariants()}>
        Back to teams
      </Link>
    </div>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  breadcrumbs,
  title,
  description,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("border-b border-border bg-surface", className)}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="min-w-0 space-y-1">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-body-tight text-foreground-secondary">
              {breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;

                return (
                  <li
                    key={`${crumb.label}-${index}`}
                    className="flex items-center gap-2"
                  >
                    {crumb.href ? (
                      <Link
                        href={crumb.href}
                        className="rounded-sm transition-colors hover:text-foreground hover:underline hover:underline-offset-4"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span
                        className={cn(
                          isLast && "text-xs font-medium text-foreground",
                        )}
                      >
                        {crumb.label}
                      </span>
                    )}
                    {!isLast ? (
                      <ChevronRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-foreground-secondary"
                      />
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {title}
          </h1>

          {description ? (
            <p className="text-body-tight text-foreground-secondary">
              {description}
            </p>
          ) : null}
        </div>

        {actions ? (
          <div className="flex flex-wrap items-center gap-3">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}

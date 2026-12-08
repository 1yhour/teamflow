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
  /** Inline pill or metadata rendered to the right of the title. */
  titleAccessory?: ReactNode;
  description?: string;
  /** Small inline text after the breadcrumbs, such as the dashboard date. */
  meta?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({
  breadcrumbs,
  title,
  titleAccessory,
  description,
  meta,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <header className={cn("border-b border-border bg-surface", className)}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 pt-5 pb-[21px] sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="min-w-0 space-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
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
                            isLast &&
                              "text-xs leading-4 font-medium tracking-[0.1px] text-foreground",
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

            {meta ? (
              <>
                <span
                  aria-hidden="true"
                  className="text-base leading-6 text-border-strong"
                >
                  ·
                </span>
                <div className="text-body-tight text-foreground-secondary">
                  {meta}
                </div>
              </>
            ) : null}
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-3">
            <h1 className="min-w-0 text-2xl font-semibold tracking-[-0.4px] break-words text-foreground">
              {title}
            </h1>
            {titleAccessory}
          </div>

          {description ? (
            <p className="text-sm leading-5 text-foreground-secondary">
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

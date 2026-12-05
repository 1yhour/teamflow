"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Menu } from "lucide-react";

import { BrandMark } from "@/components/shared/BrandMark";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

interface MobileNavProps {
  children: ReactNode;
}

export function MobileNav({ children }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border bg-surface px-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Open navigation"
              />
            }
          >
            <Menu aria-hidden="true" />
          </SheetTrigger>
          <SheetContent
            side="left"
            showCloseButton={false}
            className="gap-0 p-0 data-[side=left]:w-64"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div
              className="h-full"
              onClick={(event) => {
                // Client navigation keeps the layout mounted, so close the
                // drawer ourselves after a nav link is activated.
                if ((event.target as HTMLElement).closest("a")) {
                  setOpen(false);
                }
              }}
            >
              {children}
            </div>
          </SheetContent>
        </Sheet>

        <BrandMark href="/dashboard" variant="sidebar" />
      </header>
    </div>
  );
}

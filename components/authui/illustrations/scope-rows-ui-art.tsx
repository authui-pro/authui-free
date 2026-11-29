import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { MONO, RAISED, SURFACE } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 19bc4dec · MIT License · https://authui.pro/license

/** Two scope rows on a raised sheet: invoices with a green check and Write, projects with an eye and Read. */
export function ScopeRowsUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[124px] w-[240px]">
        <div
          className={cn(
            "ring-foreground/7 absolute inset-x-[22px] top-2 h-[46px] rounded-xl opacity-70 ring-1",
            SURFACE,
          )}
        />
        <div
          className={cn("absolute inset-x-1.5 top-[22px] grid rounded-xl px-2.5 py-1.5", RAISED)}
        >
          <div className="flex h-[38px] items-center gap-2 text-[13px]">
            <span className="grid size-6 flex-none place-items-center rounded-[7px] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Glyph strokeWidth={2.5} className="size-3.5">
                <path d="M20 6 9 17l-5-5" />
              </Glyph>
            </span>
            <span className={cn("flex-1", MONO)}>invoices</span>
            <span className="bg-muted rounded-full px-2 py-0.5 text-xs font-medium">Write</span>
          </div>
          <div className="flex h-[38px] items-center gap-2 border-t text-[13px]">
            <span className="grid size-6 flex-none place-items-center rounded-[7px] bg-blue-500/15 text-blue-600 dark:text-blue-400">
              <Glyph className="size-3.5">
                <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
                <circle cx="12" cy="12" r="3" />
              </Glyph>
            </span>
            <span className={cn("flex-1", MONO)}>projects</span>
            <span className="bg-muted rounded-full px-2 py-0.5 text-xs font-medium">Read</span>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { FLOAT, RAISED, SURFACE } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 1df82646 · MIT License · https://authui.pro/license

/** A workspace row struck through and marked "Removed", and a toast: using the dashboard. */
export function WorkspaceRemovedFragmentsArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={cn("w-[300px]", className)} {...props}>
      <div className="grid w-full pt-2 pb-1">
        <div className={cn("relative z-10 flex items-center gap-3 rounded-xl px-3.5 py-3", RAISED)}>
          <span className="grid size-8 flex-none place-items-center rounded-lg bg-amber-500 text-xs font-semibold text-amber-950 opacity-60 grayscale">
            MK
          </span>
          <span className="text-muted-foreground decoration-muted-foreground/70 flex-1 text-sm font-semibold line-through">
            Marketing
          </span>
          <span className="rounded-full bg-red-500/12 px-2 py-0.5 text-xs font-medium text-red-600 dark:text-red-400">
            Removed
          </span>
        </div>
        <div className="border-border bg-muted mx-3.5 h-3 rounded-b-xl border border-t-0" />
        <div
          className={cn(
            "mt-3 ml-14 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium",
            FLOAT,
          )}
        >
          <span className={cn("bg-muted grid size-7 place-items-center rounded-lg", SURFACE)}>
            <Glyph className="size-4">
              <rect width="7" height="9" x="3" y="3" rx="1" />
              <rect width="7" height="5" x="14" y="3" rx="1" />
              <rect width="7" height="9" x="14" y="12" rx="1" />
              <rect width="7" height="5" x="3" y="16" rx="1" />
            </Glyph>
          </span>
          Using dashboard
        </div>
      </div>
    </SceneRoot>
  )
}

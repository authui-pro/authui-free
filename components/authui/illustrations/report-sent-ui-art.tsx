import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { TRAY, TRAY_OK, TRAY_ROW } from "./ai-trust-b-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 1dce29ea · MIT License · https://authui.pro/license

/**
 * UI fragments: a "Report sent" row with a green check, then "AI label kept" (a flag) and "Team
 * is reviewing" (a clock).
 */
export function ReportSentUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={cn("p-2", className)} {...props}>
      <div className={TRAY}>
        <div className={cn(TRAY_ROW, TRAY_OK)}>
          <Glyph>
            <circle cx="12" cy="12" r="10" />
            <path d="m9 12 2 2 4-4" />
          </Glyph>
          <span className="font-semibold">Report sent</span>
        </div>
        <div className={TRAY_ROW}>
          <Glyph>
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
            <path d="M4 22v-7" />
          </Glyph>
          <span>AI label kept</span>
        </div>
        <div className={TRAY_ROW}>
          <Glyph>
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </Glyph>
          <span>Team is reviewing</span>
        </div>
      </div>
    </SceneRoot>
  )
}

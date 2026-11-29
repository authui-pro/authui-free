import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { TRAY, TRAY_OK, TRAY_ROW } from "./ai-trust-b-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file ee505982 · MIT License · https://authui.pro/license

/**
 * UI fragments: a "New chat" row with a sparkle, an empty chat row and a "Report kept in Docs"
 * row with a green file: a fresh chat, the work saved.
 */
export function NewChatUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={cn("p-2", className)} {...props}>
      <div className={TRAY}>
        <div className={TRAY_ROW}>
          <Glyph>
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
          </Glyph>
          <span className="font-semibold">New chat</span>
        </div>
        <div className={TRAY_ROW}>
          <Glyph>
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </Glyph>
          <span className="bg-foreground/12 h-1.5 flex-1 rounded-full" />
        </div>
        <div className={cn(TRAY_ROW, TRAY_OK)}>
          <Glyph>
            <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
            <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          </Glyph>
          <span>Report kept in Docs</span>
        </div>
      </div>
    </SceneRoot>
  )
}

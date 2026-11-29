import type { ComponentProps } from "react"

import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 409d73a3 · MIT License · https://authui.pro/license

const ROW = "bg-card ring-border flex h-8 items-center gap-2 rounded-lg px-2 ring-1"

/** UI fragments: a chat's rows (a message, an AI answer) and a red “3 messages” row to clear. */
export function ClearChatUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="ring-border grid w-[220px] gap-2 rounded-xl bg-[color-mix(in_oklab,var(--muted)_50%,var(--card))] p-3 shadow-[0_8px_20px_-12px_rgb(0_0_0/0.25)] ring-1">
        <div className={ROW}>
          <Glyph className="text-muted-foreground size-3.5">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </Glyph>
          <span className="bg-muted-foreground/30 h-1.5 flex-1 rounded-full" />
        </div>
        <div className={ROW}>
          <Glyph className="text-muted-foreground size-3.5">
            <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
            <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
          </Glyph>
          <span className="bg-muted-foreground/30 h-1.5 w-[60%] rounded-full" />
        </div>
        <div className={ROW}>
          <Glyph className="size-3.5 text-red-700 dark:text-red-400">
            <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2" />
          </Glyph>
          <span className="font-semibold">3 messages</span>
        </div>
      </div>
    </SceneRoot>
  )
}

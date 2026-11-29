import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { AI_TEXT, AI_TINT_BG } from "./ai-models-b-parts"
import { FLOAT, OK_TEXT, RAISED } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 813e3900 · MIT License · https://authui.pro/license

const ROW = "absolute flex h-8 items-center gap-2 rounded-lg px-2 whitespace-nowrap"

/** Three floating fragments of AI settings: Tone set to Concise, Web search switched on, Saved. */
export function PrefsFragmentsUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[92px] w-[220px]">
        <div className={cn(ROW, RAISED, "top-0 left-0 w-44")}>
          <span
            className={cn(
              "grid size-5 flex-none place-items-center rounded-md",
              AI_TINT_BG,
              AI_TEXT,
            )}
          >
            <Glyph className="size-3.5">
              <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
            </Glyph>
          </span>
          <b className="font-semibold">Tone</b>
          <span className="flex-1" />
          <span
            className={cn(
              "inline-flex h-[22px] items-center rounded-full px-2 font-semibold",
              AI_TINT_BG,
              AI_TEXT,
            )}
          >
            Concise
          </span>
        </div>
        <div className={cn(ROW, RAISED, "top-7 right-0 w-[168px]")}>
          <Glyph className="text-muted-foreground size-3.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
          </Glyph>
          <span>Web search</span>
          <span className="flex-1" />
          <span className="bg-primary relative h-4 w-7 rounded-full">
            <i className="bg-primary-foreground absolute top-0.5 right-0.5 size-3 rounded-full" />
          </span>
        </div>
        <div
          className={cn(
            "absolute top-[64px] left-4 flex h-7 items-center gap-1.5 rounded-full px-2.5",
            FLOAT,
          )}
        >
          <Glyph className={cn("size-3.5", OK_TEXT)}>
            <path d="M20 6 9 17l-5-5" />
          </Glyph>
          Saved
        </div>
      </div>
    </SceneRoot>
  )
}

import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { AI_TEXT, AI_TINT_BG } from "./ai-models-b-parts"
import { RAISED } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 82561ffe · MIT License · https://authui.pro/license

const ROWS = [
  ["Tone", "Concise", "Default"],
  ["Length", "Short", "Medium"],
  ["Language", "English", "Auto"],
] as const

/** Three AI settings struck through back to their defaults on a card, a round reset button. */
export function ResetDefaultsUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[128px] w-[204px]">
        <div className={cn("absolute top-8 left-0 grid w-48 rounded-[10px] px-2 py-1", RAISED)}>
          {ROWS.map(([name, was, now]) => (
            <div
              key={name}
              className="flex h-7 items-center gap-1.5 whitespace-nowrap [&+&]:border-t"
            >
              <b className="font-semibold">{name}</b>
              <span className="flex-1" />
              <span className="text-muted-foreground line-through">{was}</span>
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-full px-2 font-semibold",
                  AI_TINT_BG,
                  AI_TEXT,
                )}
              >
                {now}
              </span>
            </div>
          ))}
        </div>
        <span className="bg-primary text-primary-foreground ring-card absolute top-0 right-0 grid size-9 place-items-center rounded-full ring-[3px]">
          <Glyph className="size-[18px]">
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </Glyph>
        </span>
      </div>
    </SceneRoot>
  )
}

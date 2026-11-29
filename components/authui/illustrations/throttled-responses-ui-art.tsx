import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { MONO } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file a7b39a72 · MIT License · https://authui.pro/license

const ROW =
  "flex items-center gap-2 rounded-lg px-3 py-2 ring-1 ring-foreground/10 [background:linear-gradient(var(--card),var(--card)),var(--background)] shadow-[0_1px_2px_rgb(0_0_0/0.04)]"
const OK = "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
const WARN = "bg-amber-500/15 text-amber-700 dark:text-amber-400"

function Code({ tone, children }: { tone: string; children: string }) {
  return (
    <span
      className={cn("inline-flex h-[22px] items-center rounded-md px-1.5 font-medium", MONO, tone)}
    >
      {children}
    </span>
  )
}

/** Response rows 200, 200, then a highlighted 429 and a dimmed one, and a "Retry in 23s" toast. */
export function ThrottledResponsesUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={cn("h-[176px] w-[252px] place-items-stretch", className)} {...props}>
      <div className="grid content-start gap-1.5 pt-1">
        <div className={ROW}>
          <Code tone={OK}>200</Code>
          <span className="bg-border h-1.5 w-24 rounded-full" />
          <span className="bg-border ml-auto h-1.5 w-7 rounded-full" />
        </div>
        <div className={ROW}>
          <Code tone={OK}>200</Code>
          <span className="bg-border h-1.5 w-[72px] rounded-full" />
          <span className="bg-border ml-auto h-1.5 w-7 rounded-full" />
        </div>
        <div
          className={cn(
            ROW,
            "shadow-[0_0_0_3px_rgb(245_158_11/0.14)] ring-amber-600/40 dark:ring-amber-400/45",
          )}
        >
          <Code tone={WARN}>429</Code>
          <span className="bg-border h-1.5 w-[84px] rounded-full" />
          <span className="bg-border ml-auto h-1.5 w-7 rounded-full" />
        </div>
        <div className={cn(ROW, "opacity-55")}>
          <span className="bg-border h-1.5 w-[30px] rounded-full" />
          <span className="bg-border h-1.5 w-[60px] rounded-full" />
        </div>
      </div>
      <div className="bg-foreground text-background absolute right-0 bottom-0 flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium shadow-[0_6px_16px_rgb(0_0_0/0.18)]">
        <Glyph className="size-3.5">
          <path d="M10 2h4" />
          <path d="m12 14 3-3" />
          <circle cx="12" cy="14" r="8" />
        </Glyph>
        Retry in 23s
      </div>
    </SceneRoot>
  )
}

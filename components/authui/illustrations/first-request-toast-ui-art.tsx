import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { FLOAT } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 5cab8e75 · MIT License · https://authui.pro/license

const BADGE = "inline-flex h-[22px] items-center rounded-md px-2 font-mono text-xs font-medium"
const OK = "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
const INFO = "bg-blue-500/12 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400"
const SKELETON = "bg-foreground/12 block h-1.5 rounded-full"

/** UI fragments: a "First request · GET /v1/projects · 200" toast over two rows of a request log. */
export function FirstRequestToastUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot
      className={cn(
        "bg-muted/60 h-[168px] w-[260px] content-center gap-2 rounded-xl p-4",
        className,
      )}
      {...props}
    >
      <div className="bg-card ring-border flex h-[34px] w-[196px] items-center gap-2 rounded-lg px-3 opacity-75 ring-1">
        <span className={cn(BADGE, OK)}>200</span>
        <span className={cn(BADGE, INFO)}>GET</span>
        <span className={cn(SKELETON, "w-16")} />
      </div>
      <div className={cn("relative flex w-[228px] items-center gap-3 rounded-[10px] p-3", FLOAT)}>
        <span className="grid size-6 flex-none place-items-center rounded-full bg-emerald-600 text-white dark:bg-emerald-500">
          <Glyph strokeWidth="3" className="size-3.5">
            <path d="M20 6 9 17l-5-5" />
          </Glyph>
        </span>
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="text-[13px] font-semibold">First request</span>
          <span className="text-muted-foreground font-mono">GET /v1/projects</span>
        </span>
        <span className={cn(BADGE, OK)}>200</span>
      </div>
      <div className="bg-card ring-border flex h-[34px] w-[196px] items-center gap-2 rounded-lg px-3 opacity-45 ring-1">
        <span className={cn(SKELETON, "w-[34px]")} />
        <span className={cn(SKELETON, "w-[42px]")} />
        <span className={cn(SKELETON, "w-[60px]")} />
      </div>
    </SceneRoot>
  )
}

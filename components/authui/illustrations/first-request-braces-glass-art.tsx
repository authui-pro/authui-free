import type { ComponentProps } from "react"

import { DataFrost, DataGlassHero, DataGlow, DataSpark } from "./data-glass-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 1c232ac5 · MIT License · https://authui.pro/license

const LINE = "bg-foreground/12 block h-1.5 rounded-full"

/** Glass: an indigo braces tile, a frosted terminal card tilted behind it and a 201 chip. */
export function FirstRequestBracesGlassArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[150px] w-[252px]">
        <DataGlow className="top-1/2 left-1/2 h-[160px] w-[200px] -translate-1/2" />
        <DataFrost className="top-[30px] left-[14px] grid h-24 w-[92px] -rotate-8 content-start gap-2 rounded-2xl px-3 pt-3.5">
          <span className="grid size-[22px] place-items-center rounded-md bg-indigo-500/15 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-300">
            <Glyph className="size-[13px]">
              <path d="m4 17 6-6-6-6" />
              <path d="M12 19h8" />
            </Glyph>
          </span>
          <span className={`${LINE} w-11`} />
          <span className={`${LINE} w-[30px]`} />
          <span className="block h-1.5 w-[38px] rounded-full bg-indigo-500/40 dark:bg-indigo-400/50" />
        </DataFrost>
        <DataGlassHero className="top-[39px] left-[90px]">
          <Glyph strokeWidth="2.2">
            <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1" />
            <path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1" />
          </Glyph>
        </DataGlassHero>
        <DataFrost className="right-3 bottom-6 inline-flex h-[30px] rotate-5 items-center gap-1.5 rounded-full px-3 font-mono text-[13px] font-semibold tabular-nums">
          <span className="size-2 rounded-full bg-emerald-500 ring-[3px] ring-emerald-500/25" />
          201
        </DataFrost>
        <DataSpark size={14} className="top-4 left-[180px]" />
        <DataSpark size={9} className="top-[127px] left-[108px] opacity-70" />
      </div>
    </SceneRoot>
  )
}

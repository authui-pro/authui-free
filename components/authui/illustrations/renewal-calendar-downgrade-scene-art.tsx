import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { FLOAT, RAISED } from "./product-art-parts"
import { Glow, Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 459cb0e2 · MIT License · https://authui.pro/license

/** The down arrow of the tile and the pill. */
const DOWN = <path d="M12 5v14M19 12l-7 7-7-7" />

/**
 * A plan change waiting for the renewal: a tilted month with the renewal day lit in blue, a blue
 * down-arrow tile on its corner and a pill naming the change. `month` heads the sheet, `offset`
 * blank days come before the 1st, `day` of `days` is lit.
 */
export function RenewalCalendarDowngradeSceneArt({
  month = "Dec 2026",
  day = 27,
  offset = 1,
  days = 31,
  label = "Team → Pro",
  className,
  ...props
}: ComponentProps<"div"> & {
  month?: string
  day?: number
  offset?: number
  days?: number
  label?: string
}) {
  const cells = Math.ceil((offset + days) / 7) * 7
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[176px] w-[280px]">
        <Glow hue="blue" className="top-1/2 left-1/2 size-60 -translate-1/2" />
        <div
          className={cn(
            "absolute top-3 left-[52px] grid w-[176px] -rotate-3 gap-2.5 rounded-xl p-3",
            RAISED,
          )}
        >
          <div className="flex items-center justify-between text-xs leading-none font-semibold">
            {month}
            <span className="flex gap-1">
              <span className="bg-foreground/12 h-1 w-3.5 rounded-full" />
              <span className="bg-foreground/12 h-1 w-3.5 rounded-full" />
            </span>
          </div>
          <div className="grid grid-cols-[repeat(7,18px)] gap-1">
            {Array.from({ length: cells }, (_, index) => {
              const date = index - offset + 1
              if (date === day)
                return (
                  <span
                    key={index}
                    className="grid h-[18px] place-items-center rounded-[5px] bg-blue-500 text-xs leading-none font-semibold text-white ring-3 ring-blue-500/25 dark:bg-blue-400"
                  >
                    {day}
                  </span>
                )
              return (
                <span
                  key={index}
                  className={cn(
                    "h-[18px] rounded-[5px]",
                    date >= 1 && date <= days && "bg-foreground/7",
                  )}
                />
              )
            })}
          </div>
        </div>
        <span className="absolute top-7 left-[214px] grid size-11 place-items-center rounded-xl bg-linear-to-b from-blue-500 to-blue-600 text-white shadow-[0_10px_20px_-10px_rgb(59_130_246/0.9)] dark:from-blue-400 dark:to-blue-500">
          <Glyph strokeWidth={2.2} className="size-[22px]">
            {DOWN}
          </Glyph>
        </span>
        <span
          className={cn(
            "absolute top-[130px] left-[136px] inline-flex h-[30px] items-center gap-2 rounded-full pr-3 pl-1.5 text-xs font-medium whitespace-nowrap",
            FLOAT,
          )}
        >
          <span className="grid size-5 place-items-center rounded-full bg-blue-500/12 text-blue-600 dark:text-blue-400">
            <Glyph strokeWidth={2.5} className="size-3">
              {DOWN}
            </Glyph>
          </span>
          {label}
        </span>
      </div>
    </SceneRoot>
  )
}

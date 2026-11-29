import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { RAISED, SURFACE } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 34bfa97f · MIT License · https://authui.pro/license

const BELL = (
  <>
    <path d="M10.268 21a2 2 0 0 0 3.464 0" />
    <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
  </>
)

/** One stop on the trial's track: a 32px dot and its date. */
function Stop({
  state,
  label,
  children,
}: {
  state: "done" | "next" | "ahead"
  label: string
  children: ReactNode
}) {
  return (
    <div className="relative grid justify-items-center gap-1.5 font-medium">
      <span
        className={cn(
          "grid size-8 place-items-center rounded-full",
          state === "done" ? "bg-blue-600 text-white dark:bg-blue-500" : SURFACE,
          state === "next" &&
            "text-blue-600 ring-2 ring-blue-600 ring-inset dark:text-blue-400 dark:ring-blue-400",
          state === "ahead" && "text-muted-foreground ring-border ring-[1.5px] ring-inset",
        )}
      >
        <Glyph className="size-[15px]" strokeWidth={state === "done" ? 3 : 2}>
          {children}
        </Glyph>
      </span>
      <span>{label}</span>
    </div>
  )
}

/** A sheet with the trial's timeline (today, the reminder, the end) and a reminder notification. */
export function TrialTimelineSceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[156px] w-[300px]">
        <div
          className={cn(
            "absolute top-2.5 left-2 grid w-[262px] gap-3.5 rounded-[14px] px-4 pt-3.5 pb-4",
            RAISED,
          )}
        >
          <div className="flex justify-between">
            <i className="bg-muted h-[7px] w-16 rounded-full" />
            <i className="bg-muted h-[7px] w-7 rounded-full" />
          </div>
          <div className="relative grid grid-cols-3">
            <span className="absolute top-[15px] left-[16%] h-0.5 w-[34%] rounded-full bg-blue-600 dark:bg-blue-400" />
            <span className="bg-border absolute top-[15px] right-[16%] left-1/2 h-0.5 rounded-full" />
            <Stop state="done" label="Today">
              <path d="M20 6 9 17l-5-5" />
            </Stop>
            <Stop state="next" label="Dec 8">
              {BELL}
            </Stop>
            <Stop state="ahead" label="Dec 11">
              <path d="M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528" />
            </Stop>
          </div>
        </div>
        <div
          className={cn(
            "absolute right-0 bottom-0 flex w-[158px] items-center gap-2 rounded-xl p-2.5",
            RAISED,
          )}
        >
          <span className="grid size-[30px] flex-none place-items-center rounded-[9px] bg-blue-600 text-white dark:bg-blue-500">
            <Glyph className="size-4">{BELL}</Glyph>
          </span>
          <span className="grid leading-4">
            <b className="font-semibold">Trial ends soon</b>
            <span className="text-muted-foreground">Dec 11</span>
          </span>
        </div>
      </div>
    </SceneRoot>
  )
}

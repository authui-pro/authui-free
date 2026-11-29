import type { ComponentProps, ReactNode } from "react"

import { cn } from "@/lib/utils"

import { MONO, RAISED } from "./product-art-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 9dbb8a94 · MIT License · https://authui.pro/license

/** A skeleton line of the drawing. */
function Bar({ className }: { className?: string }) {
  return <i className={cn("bg-muted block h-1.5 rounded-full", className)} />
}

/** A small flat accent tile with a line icon in it. */
function SmallTile({ children }: { children: ReactNode }) {
  return (
    <span className="grid size-6 flex-none place-items-center rounded-[7px] bg-blue-500/12 text-blue-600 dark:bg-blue-400/15 dark:text-blue-400">
      <Glyph className="size-3.5">{children}</Glyph>
    </span>
  )
}

/**
 * The first delivery: an invoice.paid event card, a webhook hub above, and a dashed arrow to
 * Your server answering 200 OK.
 */
export function FirstDeliverySceneArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[164px] w-[340px]">
        <span className="absolute top-0.5 left-[150px] grid size-10 place-items-center rounded-xl bg-blue-600 text-white shadow-[0_0_0_4px_var(--card),0_8px_16px_-8px_rgb(37_99_235/0.8)] dark:bg-blue-400 dark:text-blue-950">
          <Glyph className="size-5">
            <path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" />
            <path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" />
            <path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" />
          </Glyph>
        </span>
        <div
          className={cn(
            "absolute top-[22px] left-1.5 grid w-[132px] -rotate-3 gap-[7px] rounded-xl px-3 py-2.5",
            RAISED,
          )}
        >
          <div className="flex items-center gap-2 font-semibold">
            <SmallTile>
              <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
              <path d="m21.854 2.147-10.94 10.939" />
            </SmallTile>
            Event
          </div>
          <span className={cn("font-medium text-blue-600 dark:text-blue-400", MONO)}>
            invoice.paid
          </span>
          <Bar className="w-[90%]" />
          <Bar className="w-[60%]" />
        </div>
        <svg
          viewBox="0 0 70 50"
          fill="none"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute top-14 left-[136px] h-[50px] w-[70px] overflow-visible stroke-blue-600 dark:stroke-blue-400"
        >
          <path d="M4 18C24 10 42 14 60 30" strokeDasharray="4 5" />
          <path d="M52 31L61 31L59 22" />
        </svg>
        <div
          className={cn(
            "absolute top-[58px] right-1.5 grid w-[136px] rotate-2 gap-[7px] rounded-xl px-3 py-2.5",
            RAISED,
          )}
        >
          <div className="flex items-center gap-2 font-semibold">
            <SmallTile>
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5V19A9 3 0 0 0 21 19V5" />
              <path d="M3 12A9 3 0 0 0 21 12" />
            </SmallTile>
            Your server
          </div>
          <Bar className="w-[80%]" />
          <Bar className="w-[55%]" />
          <span
            className={cn(
              "inline-flex h-[22px] items-center gap-1 justify-self-start rounded-full bg-emerald-500/14 px-2 font-semibold text-emerald-700 dark:text-emerald-400",
              MONO,
            )}
          >
            <Glyph className="size-3" strokeWidth={3}>
              <path d="M20 6 9 17l-5-5" />
            </Glyph>
            200 OK
          </span>
        </div>
      </div>
    </SceneRoot>
  )
}

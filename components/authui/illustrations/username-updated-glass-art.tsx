import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { GLASS, Glow, Glyph, SceneRoot, SHEEN } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file f276c20a · MIT License · https://authui.pro/license

/** A glass tile with an @, a green check on its corner and the new handle in a frosted pill. */
export function UsernameUpdatedGlassArt({
  handle = "@jordan-doe",
  className,
  ...props
}: ComponentProps<"div"> & { handle?: string }) {
  return (
    <SceneRoot className={cn("h-[148px] w-[280px]", className)} {...props}>
      <Glow hue="blue" className="top-1/2 left-[34%] size-52 -translate-1/2" />
      <Glow hue="violet" className="top-[66%] left-[66%] size-48 -translate-1/2" />
      <span
        className={cn(
          "absolute top-4 left-[58px] grid size-[108px] place-items-center rounded-[30px]",
          GLASS,
        )}
      >
        <span className={SHEEN} />
        <Glyph className="relative size-16" strokeWidth="1.85">
          <circle cx="12" cy="12" r="4" />
          <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
        </Glyph>
      </span>
      <span className="ring-card absolute top-1.5 left-[144px] grid size-[42px] place-items-center rounded-full bg-linear-to-b from-emerald-400 to-emerald-600 text-white shadow-[0_8px_16px_-6px_rgb(5_150_105/0.8)] ring-[3px]">
        <Glyph className="size-[22px]" strokeWidth="2.6">
          <path d="M6 12.5l4 4.5 8.5-10" />
        </Glyph>
      </span>
      <span
        className={cn(
          "absolute top-[92px] left-[138px] flex h-[34px] items-center gap-[7px] rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap",
          GLASS,
        )}
      >
        <span className="size-2 rounded-full bg-emerald-500" />
        {handle}
      </span>
    </SceneRoot>
  )
}

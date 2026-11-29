import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { GLASS, Glow, SHEEN, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 15c69c70 · MIT License · https://authui.pro/license

const SPARK = "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)"

/** Glass: a green tile with a white toggle switched on, a frosted "Live mode" chip and sparkles. */
export function GoLiveSwitchGlassArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={cn("h-24 w-[200px]", className)} {...props}>
      <Glow hue="green" className="top-10 left-[88px] size-44 -translate-1/2" />
      <span
        className="absolute top-3 left-[30px] size-2 bg-[#5eb885] opacity-80 dark:bg-[#61bd8a]"
        style={{ clipPath: SPARK }}
      />
      <span
        className="absolute top-3.5 left-[146px] size-1.5 bg-[#5eb885] opacity-80 dark:bg-[#61bd8a]"
        style={{ clipPath: SPARK }}
      />
      <span className="absolute top-1 left-[52px] grid size-[72px] place-items-center rounded-[20px] bg-linear-160 from-[#5eb885] to-[#1f9d55] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.45),0_0_0_1px_rgb(20_80_40/0.12),0_18px_32px_-14px_#1f9d55] dark:from-[#4fae7b] dark:to-[#1d8f50] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_18px_32px_-14px_rgb(0_0_0/0.6)]">
        <span className={SHEEN} />
        <svg
          viewBox="-32 -32 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="relative size-[42px] overflow-visible"
        >
          <rect x="-24" y="-13" width="48" height="26" rx="13" />
          <circle cx="11" cy="0" r="7.5" fill="currentColor" stroke="none" />
          <path d="M-14 0H-4" strokeWidth="3.6" opacity="0.7" />
        </svg>
      </span>
      <span
        className={cn(
          "absolute top-14 left-[98px] inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold whitespace-nowrap",
          GLASS,
        )}
      >
        <span className="size-2 rounded-full bg-[#1f9d55] dark:bg-[#4fae7b]" />
        Live mode
      </span>
    </SceneRoot>
  )
}

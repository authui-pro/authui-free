import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { GLASS, SHEEN } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 7ff6ae6a · MIT License · https://authui.pro/license

/** The glass scene's indigo: a glossy hero tile, its halo and the sparkles around it. */
export const DATA_GLASS_SPARK = "text-indigo-500 dark:text-indigo-400"

/**
 * The hero: a 72px indigo tile with a light top edge, an 8px halo and a coloured shadow, a white
 * line icon in it. Place it with `className` (absolute, left/top).
 */
export function DataGlassHero({ className, children, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "absolute grid size-[72px] place-items-center overflow-hidden rounded-[22px] bg-linear-to-b from-indigo-400 to-indigo-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.55),0_0_0_8px_rgb(99_102_241/0.12),0_18px_28px_-12px_rgb(99_102_241/0.7)] dark:from-indigo-400 dark:to-indigo-600 [&_svg]:relative [&_svg]:size-8",
        className,
      )}
      {...props}
    >
      <span className={SHEEN} />
      {children}
    </span>
  )
}

/** A frosted piece (card, tile, chip) floating beside the hero. */
export function DataFrost({ className, ...props }: ComponentProps<"span">) {
  return <span className={cn("absolute", GLASS, className)} {...props} />
}

/** A four-point sparkle, `size` px, in the scene's indigo. */
export function DataSpark({ size, className }: { size: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      className={cn("absolute", DATA_GLASS_SPARK, className)}
    >
      <path fill="currentColor" d="M8 0q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8z" />
    </svg>
  )
}

/** The indigo glow behind the hero (fades out well inside its own box). */
export function DataGlow({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute rounded-full bg-radial from-indigo-500/26 to-transparent to-70% dark:from-indigo-400/20",
        className,
      )}
    />
  )
}

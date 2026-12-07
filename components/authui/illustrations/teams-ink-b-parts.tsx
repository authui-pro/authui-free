import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 55b5d430 · MIT License · https://authui.pro/license

/**
 * Teams ink pictures: one ink line in the foreground colour (`InkScene`), a warm yellow blob, its
 * pale twin, a cream paper tint; every filled shape sits on the page colour first so it stays
 * opaque where a theme's card is see-through.
 */
export const TEAM_INK_BLOB = "fill-[#ffcd47] stroke-none dark:fill-[#c79a26]"
export const TEAM_INK_BLOB_SOFT = "fill-[#ffe6a0] stroke-none dark:fill-[#5a4718]"

const TONE = {
  card: "fill-card",
  tint: "fill-[#fff1c9] dark:fill-[#2e2918]",
  blob: "fill-[#ffcd47] dark:fill-[#c79a26]",
  soft: "fill-[#ffe6a0] dark:fill-[#5a4718]",
} as const

type Tone = keyof typeof TONE

const UNDER = "fill-background stroke-none"

/** An inked path filled with a tone. */
export function TeamInkPath({
  tone = "card",
  className,
  ...props
}: ComponentProps<"path"> & { tone?: Tone }) {
  return (
    <>
      <path {...props} className={UNDER} />
      <path {...props} className={cn(TONE[tone], className)} />
    </>
  )
}

/** An inked rectangle filled with a tone. */
export function TeamInkRect({
  tone = "card",
  className,
  ...props
}: ComponentProps<"rect"> & { tone?: Tone }) {
  return (
    <>
      <rect {...props} className={UNDER} />
      <rect {...props} className={cn(TONE[tone], className)} />
    </>
  )
}

/** An inked circle filled with a tone. */
export function TeamInkCircle({
  tone = "card",
  className,
  ...props
}: ComponentProps<"circle"> & { tone?: Tone }) {
  return (
    <>
      <circle {...props} className={UNDER} />
      <circle {...props} className={cn(TONE[tone], className)} />
    </>
  )
}

/** Ink lettering, 12px semibold. */
export const TEAM_INK_TEXT = "fill-foreground stroke-none text-[12px] font-semibold"

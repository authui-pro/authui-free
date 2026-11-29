import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

// Copyright (c) 2026 AuthUI · shared file 426b38ea · MIT License · https://authui.pro/license

/** The ink palette: one warm yellow blob and its pale twin, light and dark. */
export const INK_BLOB = "fill-[#ffcd47] dark:fill-[#c79a26]"
export const INK_BLOB_SOFT = "fill-[#ffe6a0] dark:fill-[#5a4718]"

/** An ink line (`thin` for hatching and details). */
export function InkLine({
  thin = false,
  className,
  ...props
}: ComponentProps<"path"> & { thin?: boolean }) {
  return (
    <path
      fill="none"
      strokeWidth={thin ? 1.5 : 2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("stroke-foreground", className)}
      {...props}
    />
  )
}

/**
 * An outlined shape filled with the card (or the blob's yellow with `accent`). Lay the same shape
 * with `INK_UNDER` first so it stays opaque where a theme's card is see-through.
 */
export const INK_UNDER = "fill-background"
export const INK_FILL = "fill-card stroke-foreground"
export const INK_FILL_ACCENT = "fill-[#ffcd47] stroke-foreground dark:fill-[#c79a26]"

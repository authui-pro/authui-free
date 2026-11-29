import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file f1378c90 · MIT License · https://authui.pro/license

/** Ink & yellow: one ink line in the foreground colour, paper on the card, a yellow blob. */
export const INK_BLOB = "fill-[#ffd45c] stroke-none dark:fill-[#7d6118]"

/**
 * Paper: an inked shape filled with the card colour over the page colour, so it stays opaque even
 * where a theme's card is see-through and hides what is drawn behind it.
 */
export function InkPaper(props: ComponentProps<"path">) {
  return (
    <>
      <path className="fill-background stroke-none" {...props} />
      <path className="fill-card" {...props} />
    </>
  )
}

/** Ink lettering inside a drawing. */
export const INK_TEXT = "fill-foreground stroke-none"

/** A hand-inked scene: an SVG drawn 1:1, 2.2px round ink by default (`strokeWidth={1.5}` thin). */
export function InkScene({
  width = 320,
  height = 150,
  viewBox,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { width?: number; height?: number; viewBox?: string }) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width={width}
        height={height}
        viewBox={viewBox ?? `0 0 ${width} ${height}`}
        fill="none"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-foreground block"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

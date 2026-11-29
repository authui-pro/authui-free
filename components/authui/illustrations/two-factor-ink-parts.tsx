import type { ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file d6e08c44 · MIT License · https://authui.pro/license

/** Ink & ochre: a yellow-ochre shadow block behind the object. */
export const OCHRE = "fill-[#ffd25e] stroke-none dark:fill-[#a07c1c]"

/** Ink & ochre: the coral sun. */
export const CORAL = "fill-[#ff9b7a] stroke-none dark:fill-[#a5503d]"

/** Paper: the page colour (opaque in glass themes), so it hides what is behind it. */
export const PAPER = "fill-background"

/** Ink lettering inside a drawing. */
export const INK_TEXT = "fill-foreground stroke-none"

/** An ink picture: a 240×150 SVG drawn 1:1, 2.2px round ink (`strokeWidth={1.6}` thin). */
export function InkArtScene({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <svg
        width="240"
        height="150"
        viewBox="0 0 240 150"
        fill="none"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-foreground block overflow-visible"
      >
        {children}
      </svg>
    </SceneRoot>
  )
}

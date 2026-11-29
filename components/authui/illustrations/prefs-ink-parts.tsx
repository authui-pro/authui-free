import type { ComponentProps, ReactNode } from "react"

import { SceneRoot } from "./scene-parts"
import { INK_FILL, INK_UNDER } from "./two-factor-settings-ink-parts"

// Copyright (c) 2026 AuthUI · shared file 9e1b1830 · MIT License · https://authui.pro/license

/** Ink lettering: bold mono in the foreground, no stroke. */
export const INK_TEXT_CLASS = "fill-foreground stroke-none font-mono"

/** An ink picture of the preferences blocks: `width`×`height`, 2.2px round ink in the foreground. */
export function PrefsInkScene({
  width,
  height,
  children,
  ...props
}: ComponentProps<"div"> & { width: number; height: number; children: ReactNode }) {
  return (
    <SceneRoot {...props}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${String(width)} ${String(height)}`}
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

/** An outlined shape filled with the card, opaque even where a theme's card is see-through. */
export function InkPaper({ d }: { d: string }) {
  return (
    <>
      <path d={d} className={`${INK_UNDER} stroke-none`} />
      <path d={d} className={INK_FILL} />
    </>
  )
}

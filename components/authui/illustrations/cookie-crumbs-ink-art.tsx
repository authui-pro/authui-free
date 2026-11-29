import type { ComponentProps } from "react"

import { INK_BLOB, INK_TEXT, InkPaper, InkScene } from "./password-reset-ink-parts"

// Copyright (c) 2026 AuthUI · shared file b07a020f · MIT License · https://authui.pro/license

const COOKIE =
  "M78.6 17 C70 11.6 58 10.6 47.6 14.4 C30.4 20.8 21.4 39.6 26.8 56.8 C32 73.6 50.4 83.6 67.6 78.8 C84.6 74 95.4 57.4 92.6 40.2 C85.4 41.6 78.2 36.6 77.2 29.2 C76.6 25 77.2 20.6 78.6 17Z"

/** An inked, bitten cookie with chocolate chips and a few crumbs, on a yellow blob. */
export function CookieCrumbsInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <InkScene width={132} height={92} className={className} {...props}>
      <path
        d="M30 34 C42 18 74 18 86 36 C98 54 88 82 64 88 C42 92 20 82 18 62 C17 52 22 42 30 34Z"
        className={INK_BLOB}
      />
      <InkPaper d={COOKIE} />
      <path d="M44 32.6 C46.6 31 49.4 32.4 49.2 35.2 C49 37.8 45.8 38.6 44.2 36.8 C43.4 35.6 43.4 33.8 44.4 32.8 Z" />
      <path d="M61.4 50 C64.4 48.4 67.6 50.2 67.2 53.4 C66.8 56.2 63.2 57 61.4 55 C60.4 53.6 60.4 51.2 61.6 50.2 Z" />
      <path d="M41.4 57.4 C43.4 56.4 45.6 57.6 45.2 59.8 C44.8 61.8 42.2 62.2 41.2 60.6 Z" />
      <path d="M62.4 28 C63.8 27 65.8 27.8 65.6 29.6 C65.4 31.2 63.2 31.6 62.4 30.2 Z" />
      <path d="M100 14 L104.6 9.4 M103.6 24.4 L110 23.6 M93.4 8 L94.6 2.6" strokeWidth={2} />
      <circle cx="98.6" cy="33" r="1.8" className={INK_TEXT} />
      <circle cx="104" cy="38.6" r="1.4" className={INK_TEXT} />
    </InkScene>
  )
}

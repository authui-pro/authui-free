import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { Chip, CodeSlots, Piece, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file 899e5df4 · MIT License · https://authui.pro/license

/** A wrong code in red, 3 of 3 attempts used, and a countdown to the next try. */
export function VerifyTooManyUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <Piece className="top-3.5">
        <CodeSlots digits="710359" tone="bad" look="wrong" />
      </Piece>
      <Chip tone="bad" className="top-[76px]">
        3 of 3 attempts
      </Chip>
      <Chip className="top-[112px]">
        <Glyph>
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11 V8 A4 4 0 0 1 16 8 V11" />
        </Glyph>
        Retry in <span className="text-foreground font-mono">4:59</span>
      </Chip>
    </UiScene>
  )
}

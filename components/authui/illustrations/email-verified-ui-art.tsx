import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { Chip, Piece, SkeletonLine, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file e01b5acc · MIT License · https://authui.pro/license

/** An email field with a green check over a form, and a Confirmed chip. */
export function EmailVerifiedUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <Piece back className="from-card to-card pt-3 pb-[46px]">
        <span className="grid gap-[7px] px-3.5">
          <SkeletonLine className="w-[46%]" />
          <SkeletonLine className="w-[78%]" />
        </span>
      </Piece>
      <Piece className="top-10 p-2">
        <span className="border-input flex h-10 w-[236px] items-center gap-2 rounded-[9px] border pr-2.5 pl-3 text-left text-[13px]">
          you@example.com
          <span className="text-background ml-auto grid size-5 place-items-center rounded-full bg-emerald-600 dark:bg-emerald-400">
            <Glyph className="size-3" strokeWidth="3">
              <path d="M5 12 L10 17 L19 7" />
            </Glyph>
          </span>
        </span>
      </Piece>
      <Chip tone="ok" className="top-[104px]">
        <Glyph>
          <path d="M12 3 L19 6 V11 C19 15.5 16 19 12 21 C8 19 5 15.5 5 11 V6 Z" />
          <path d="M9 12 L11 14 L15 10" />
        </Glyph>
        Confirmed
      </Chip>
    </UiScene>
  )
}

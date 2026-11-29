import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { CodeSlots, IconBox, NoticeRow, Piece, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file 668d8725 · MIT License · https://authui.pro/license

/** A spent code greyed out behind a timer at 0:00 with a Resend button. */
export function CodeExpiredUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <Piece back className="top-2.5">
        <CodeSlots digits="482916" look="dim" className="justify-center" />
      </Piece>
      <Piece className="top-[78px] w-[236px]">
        <NoticeRow
          icon={
            <IconBox tone="warn">
              <Glyph className="size-[18px]">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 8 V12 L15 14" />
              </Glyph>
            </IconBox>
          }
          title={<span className="font-mono">0:00</span>}
          line="Code timed out"
          end={
            <span className="bg-primary text-primary-foreground ml-auto grid h-[26px] place-items-center rounded-[7px] px-2.5 font-semibold">
              Resend
            </span>
          }
        />
      </Piece>
    </UiScene>
  )
}

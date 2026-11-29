import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { CodeSlots, CodeText, IconBox, NoticeRow, Piece, Time, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file 3afd768b · MIT License · https://authui.pro/license

/** A text message with the code behind, and the code almost typed into six slots. */
export function PhoneCodeUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <Piece back className="rounded-2xl">
        <NoticeRow
          className="text-[12.5px]"
          icon={
            <IconBox tone="info">
              <Glyph className="size-[18px]">
                <path d="M6 5 H18 A3 3 0 0 1 21 8 V14 A3 3 0 0 1 18 17 H11 L6 21 V17 A3 3 0 0 1 3 14 V8 A3 3 0 0 1 6 5 Z" />
              </Glyph>
            </IconBox>
          }
          title="SMS"
          line={
            <>
              <CodeText>482916</CodeText> is your code
            </>
          }
          end={<Time>now</Time>}
        />
      </Piece>
      <Piece>
        <CodeSlots digits="4829" caret />
      </Piece>
    </UiScene>
  )
}

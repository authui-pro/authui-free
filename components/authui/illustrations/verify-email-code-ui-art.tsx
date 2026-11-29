import type { ComponentProps } from "react"

import { CodeSlots, CodeText, IconBox, NoticeRow, Piece, Time, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file ef60bc79 · MIT License · https://authui.pro/license

/** The email with the code peeking from behind, and the code half typed into six slots. */
export function VerifyEmailCodeUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <Piece back>
        <NoticeRow
          className="text-[12.5px]"
          icon={
            <IconBox solid>
              <svg
                viewBox="0 0 32 32"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="size-[18px]"
              >
                <rect x="3" y="3" width="26" height="26" rx="7.5" strokeWidth="2.4" />
                <path d="M11 21 L16 10.5 L21 21" strokeWidth="2.6" />
              </svg>
            </IconBox>
          }
          title="Acme"
          line={
            <>
              Your code is <CodeText>482916</CodeText>
            </>
          }
          end={<Time>now</Time>}
        />
      </Piece>
      <Piece>
        <CodeSlots digits="482" caret />
      </Piece>
    </UiScene>
  )
}

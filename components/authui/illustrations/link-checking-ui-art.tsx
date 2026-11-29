import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { Chip, IconBox, LinkWindow, PageLines, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file c496857e · MIT License · https://authui.pro/license

/** The verify link open in a browser with a spinner and a Checking link chip. */
export function LinkCheckingUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <LinkWindow>
        <IconBox tone="info" className="size-10 rounded-xl">
          <Glyph className="size-[22px]" strokeWidth="2.2">
            <circle cx="12" cy="12" r="8" className="opacity-25" />
            <path d="M12 4 A8 8 0 1 1 4 12" />
          </Glyph>
        </IconBox>
        <PageLines tone="info" />
      </LinkWindow>
      <Chip tone="info" className="top-[106px]">
        Checking link…
      </Chip>
    </UiScene>
  )
}

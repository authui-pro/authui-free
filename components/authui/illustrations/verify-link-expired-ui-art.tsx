import type { ComponentProps } from "react"

import { Glyph } from "./scene-parts"
import { Chip, IconBox, LinkWindow, PageLines, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file ab3b3409 · MIT License · https://authui.pro/license

/** The verify link open in a browser with a clock: valid for an hour, now ended. */
export function VerifyLinkExpiredUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <LinkWindow>
        <IconBox tone="warn" className="size-10 rounded-xl">
          <Glyph className="size-[22px]">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 8 V12 L15 14" />
          </Glyph>
        </IconBox>
        <PageLines tone="warn" />
      </LinkWindow>
      <Chip tone="warn" className="top-[106px]">
        Valid 1h · ended
      </Chip>
    </UiScene>
  )
}

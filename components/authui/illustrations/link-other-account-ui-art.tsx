import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { Chip, LinkWindow, SkeletonLine, TONE_TEXT, TONE_TINT, UiScene } from "./verify-ui-parts"

// Copyright (c) 2026 AuthUI · shared file 42d71467 · MIT License · https://authui.pro/license

/** The verify link open in a browser: the link's account JD is not the signed-in AK. */
export function LinkOtherAccountUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <UiScene className={className} {...props}>
      <LinkWindow>
        <span
          className={cn(
            "grid size-10 flex-none place-items-center rounded-full border border-orange-500/30 text-[13px] leading-none font-semibold dark:border-orange-400/30",
            TONE_TINT.warn,
            TONE_TEXT.warn,
          )}
        >
          JD
        </span>
        <span className="text-muted-foreground flex-none text-[15px] leading-none font-semibold">
          ≠
        </span>
        <span className="bg-muted text-muted-foreground border-border grid size-10 flex-none place-items-center rounded-full border text-[13px] leading-none font-semibold">
          AK
        </span>
        <span className="grid flex-1 gap-[7px]">
          <SkeletonLine className="w-[80%]" />
          <SkeletonLine className="w-[56%]" />
        </span>
      </LinkWindow>
      <Chip tone="warn" className="top-[106px]">
        Link for JD · you’re AK
      </Chip>
    </UiScene>
  )
}

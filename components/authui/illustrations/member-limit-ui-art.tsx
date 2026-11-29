import type { ComponentProps } from "react"

import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 092a8fb3 · MIT License · https://authui.pro/license

/** The warning hue of the fragment: an orange tint and text readable on it, light and dark. */
const WARN = "bg-orange-500/12 text-orange-700 dark:bg-orange-400/14 dark:text-orange-400"

/**
 * A members card at its limit: "1 of 1 members" in orange, the owner's avatar and two invitees
 * with dashed orange rings who don't fit, a sheet behind it.
 */
export function MemberLimitUiArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[132px] w-[300px] text-left leading-4">
        <div className="bg-muted absolute inset-x-[22px] top-[30px] h-[78px] rounded-[14px] border" />
        <div className="bg-background absolute inset-x-0 top-2 rounded-[14px] shadow-[0_12px_24px_-12px_rgb(0_0_0/0.25)] dark:shadow-[0_12px_24px_-12px_rgb(0_0_0/0.6)]">
          <div className="bg-card grid gap-3 rounded-[inherit] border px-4 py-3.5">
            <div className="flex items-center gap-3">
              <span className={`grid size-9 flex-none place-items-center rounded-full ${WARN}`}>
                <Glyph className="size-[18px]">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </Glyph>
              </span>
              <span className="grid min-w-0 flex-1 gap-0.5">
                <span className="text-foreground text-[15px] leading-5 font-semibold">Members</span>
                <span className="text-muted-foreground text-[13px] leading-4">Pro plan</span>
              </span>
              <span
                className={`inline-flex h-[26px] items-center rounded-full px-2.5 font-semibold ${WARN}`}
              >
                1 of 1 members
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="bg-primary text-primary-foreground grid size-7 place-items-center rounded-full font-semibold">
                JD
              </span>
              {["AK", "SL"].map((initials) => (
                <span
                  key={initials}
                  className="grid size-7 place-items-center rounded-full border-[1.5px] border-dashed border-orange-600 font-semibold text-orange-700 dark:border-orange-400 dark:text-orange-400"
                >
                  {initials}
                </span>
              ))}
              <span className="text-muted-foreground grid size-7 place-items-center rounded-full border">
                <Glyph className="size-3.5">
                  <path d="M5 12h14M12 5v14" />
                </Glyph>
              </span>
            </div>
          </div>
        </div>
      </div>
    </SceneRoot>
  )
}

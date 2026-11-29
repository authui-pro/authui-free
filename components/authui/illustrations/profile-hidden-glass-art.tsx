import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

import { DataFrost, DataGlassHero, DataGlow, DataSpark } from "./data-glass-parts"
import { Glyph, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 168195f9 · MIT License · https://authui.pro/license

/** Who sees the profile: the hero's glyph and the chip's words change with it. */
export type ProfileVisibility = "private" | "members" | "public"

const LABEL: Record<ProfileVisibility, string> = {
  private: "Hidden",
  members: "Members",
  public: "Public",
}

function HeroGlyph({ level }: { level: ProfileVisibility }) {
  if (level === "public")
    return (
      <Glyph strokeWidth="2.2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" />
      </Glyph>
    )
  if (level === "members")
    return (
      <Glyph strokeWidth="2.2">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </Glyph>
    )
  return (
    <Glyph strokeWidth="2.2">
      <path d="M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" />
    </Glyph>
  )
}

/**
 * Glass: a frosted profile card tilted beside an indigo tile with the visibility's glyph, a chip
 * with a switch and its name (Hidden, Members, Public), and a frosted @ for the email.
 */
export function ProfileHiddenGlassArt({
  level = "private",
  className,
  ...props
}: ComponentProps<"div"> & { level?: ProfileVisibility }) {
  const on = level !== "private"
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative h-[164px] w-[300px]">
        <DataGlow className="top-[79px] left-1/2 h-[170px] w-[230px] -translate-1/2" />
        <DataFrost className="top-[26px] left-[18px] grid h-28 w-[92px] -rotate-7 content-center justify-items-center gap-2 rounded-[18px]">
          <span className="grid size-[34px] place-items-center rounded-full bg-indigo-500/16 text-[13px] font-semibold text-indigo-700 dark:text-indigo-300">
            JD
          </span>
          <span className="bg-foreground/14 block h-1.5 w-[52px] rounded-full" />
          <span className="bg-foreground/14 block h-1.5 w-9 rounded-full" />
        </DataFrost>
        <DataGlassHero className="top-10 left-[114px]">
          <HeroGlyph level={level} />
        </DataGlassHero>
        <DataFrost className="text-muted-foreground top-[52px] left-[192px] inline-flex h-8 rotate-5 items-center gap-2 rounded-full pr-3 pl-2 whitespace-nowrap">
          <span
            className={cn(
              "relative h-4 w-[26px] rounded-full",
              on ? "bg-indigo-500 dark:bg-indigo-400" : "bg-foreground/18",
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 size-3 rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.25)]",
                on ? "left-3" : "left-0.5",
              )}
            />
          </span>
          {LABEL[level]}
        </DataFrost>
        <DataFrost className="text-muted-foreground top-[100px] left-[222px] grid size-10 -rotate-6 place-items-center rounded-[13px]">
          <Glyph className="size-[18px]">
            <circle cx="12" cy="12" r="4" />
            <path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-3.92 7.94" />
          </Glyph>
        </DataFrost>
        <DataSpark size={16} className="top-[18px] left-[186px]" />
        <DataSpark size={10} className="top-[126px] left-[108px]" />
      </div>
    </SceneRoot>
  )
}

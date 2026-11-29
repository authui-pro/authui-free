import type { ComponentProps, ReactNode } from "react"

import { ClockIcon, ArrowRightIcon, MapPinIcon } from "lucide-react"
import { cn } from "@/lib/utils"

import { MONO, Sheet } from "./product-art-parts"
import { Glow, HUE_RING, HUE_TEXT, HUE_TINT, SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file f5b4c4fa · MIT License · https://authui.pro/license

/** A clock card: an icon tile, the time and whose clock it is. */
function Clock({
  muted = false,
  icon,
  time,
  caption,
  children,
}: {
  muted?: boolean
  icon: ReactNode
  time: string
  caption: string
  children?: ReactNode
}) {
  return (
    <Sheet className="relative grid w-28 justify-items-center gap-1 px-3 pt-3.5 pb-3">
      {children}
      <span
        className={cn(
          "mb-1 grid size-10 place-items-center rounded-xl ring-1 ring-inset [&_svg]:size-5",
          muted
            ? "bg-muted text-muted-foreground ring-border"
            : [HUE_TINT.blue, HUE_RING.blue, HUE_TEXT.blue],
        )}
      >
        {icon}
      </span>
      <b className={`text-lg font-semibold tracking-wide ${MONO}`}>{time}</b>
      <span className="text-muted-foreground">{caption}</span>
    </Sheet>
  )
}

/** Two clock cards, the account's 14:30 and this device's 08:30 with an amber dot, an arrow between. */
export function TimeZoneMismatchArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative flex h-[150px] w-[300px] items-center justify-center gap-2.5">
        <Glow hue="blue" className="top-1/2 left-1/2 h-[180px] w-[260px] -translate-1/2" />
        <Clock
          icon={
            <ClockIcon />
          }
          time="14:30"
          caption="Account"
        />
        <div className="text-muted-foreground relative flex items-center gap-1">
          <span className="border-foreground/30 w-2.5 border-t-[1.5px] border-dashed" />
          <span className="bg-card ring-foreground/10 grid size-7 place-items-center rounded-full ring-1 [&_svg]:size-3.5">
            <ArrowRightIcon />
          </span>
          <span className="border-foreground/30 w-2.5 border-t-[1.5px] border-dashed" />
        </div>
        <Clock
          muted
          icon={
            <MapPinIcon />
          }
          time="08:30"
          caption="This device"
        >
          <span className="ring-card absolute top-2.5 right-2.5 size-2 rounded-full bg-amber-500 ring-[3px]" />
        </Clock>
      </div>
    </SceneRoot>
  )
}

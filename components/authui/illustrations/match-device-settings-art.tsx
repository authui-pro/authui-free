import type { ComponentProps, ReactNode } from "react"

import { AccessibilityIcon, MoveIcon, ContrastIcon, MonitorIcon } from "lucide-react"
import { Sheet, TextBar } from "./product-art-parts"
import { Glow, Label, SceneRoot, Tile } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 7f417aef · MIT License · https://authui.pro/license

/** A settings row in miniature: an icon, a bar for its name, a switch that is on. */
function Toggle({ icon, short = false }: { icon: ReactNode; short?: boolean }) {
  return (
    <div className="text-muted-foreground flex items-center gap-2 [&_svg]:size-3.5">
      {icon}
      <TextBar className={short ? "w-14" : "flex-1"} />
      {short && <span className="flex-1" />}
      <span className="relative h-3.5 w-6 flex-none rounded-full bg-blue-600 dark:bg-blue-500">
        <span className="bg-card absolute top-0.5 right-0.5 size-2.5 rounded-full" />
      </span>
    </div>
  )
}

/** An accessibility tile linked to a device's settings: less motion and more contrast, both on. */
export function MatchDeviceSettingsArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <SceneRoot className={className} {...props}>
      <div className="relative grid h-[156px] w-[300px] content-center justify-items-center gap-3.5">
        <Glow hue="blue" className="top-1/2 left-1/2 h-[180px] w-[260px] -translate-1/2" />
        <div className="relative flex items-center">
          <Tile hue="blue" className="size-[72px] rounded-[20px] [&_svg]:size-8">
            <AccessibilityIcon />
          </Tile>
          <span className="border-foreground/30 w-6 border-t-[1.5px] border-dashed" />
          <Sheet className="grid w-[150px] gap-2.5 rounded-[14px] px-3 py-2.5">
            <Toggle
              icon={
                <MoveIcon />
              }
            />
            <Toggle
              short
              icon={
                <ContrastIcon />
              }
            />
          </Sheet>
        </div>
        <Label className="bg-card relative">
          <MonitorIcon />
          From your device
        </Label>
      </div>
    </SceneRoot>
  )
}

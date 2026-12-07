import type { ComponentProps } from "react"

import { TeamsInkPlate, TeamsInkScene, TeamsInkSpot, ring, roundRect } from "./teams-ink-a-parts"

// Copyright (c) 2026 AuthUI · shared file 7f6e7092 · MIT License · https://authui.pro/license

/** Ink: a badge left hanging on a coat hook over a yellow blob, an arrow pointing away. */
export function BadgeOnHookInkArt({ className, ...props }: ComponentProps<"div">) {
  return (
    <TeamsInkScene w={200} h={112} className={className} {...props}>
      <TeamsInkSpot d="M70 18c22-12 62-8 72 14s6 52-18 62-58 6-66-14-10-50 12-62z" />
      <TeamsInkSpot soft d={ring(40, 30, 7)} />
      <TeamsInkSpot soft d={ring(168, 90, 5)} />
      <path d="M22 16H178M48 16v10q0 6 6 6M152 16v10q0 6 6 6M100 16v8q0 6-6 6M94 30L84 50M94 30L104 50" />
      <TeamsInkPlate d={roundRect(74, 50, 40, 44, 4)} />
      <TeamsInkPlate d={roundRect(88, 46, 12, 7, 2)} tone="soft" />
      <path d={ring(94, 66, 6)} />
      <path d="M84 84q2-7 10-7t10 7" />
      <path d="M126 60h22M140 54l8 6-8 6M58 64l-7-2M60 76h-8" strokeWidth="1.4" />
    </TeamsInkScene>
  )
}

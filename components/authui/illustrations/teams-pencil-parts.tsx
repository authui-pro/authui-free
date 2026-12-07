import { useId, type ComponentProps, type ReactNode } from "react"

import { cn } from "@/lib/utils"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 06b2d4e6 · MIT License · https://authui.pro/license

/**
 * The frame of the Teams pencil pictures: `currentColor` strokes broken into graphite grain (fixed
 * path data, the filter id from `useId`), separated by opacity. Labels are hand-lettered strokes,
 * never a typed font. `soft` draws in a lighter graphite (the team and guest pictures).
 */
export function TeamsPencilScene({
  viewBox,
  width,
  height,
  strokeWidth = 1.4,
  soft = false,
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "children"> & {
  viewBox: string
  width: number
  height: number
  strokeWidth?: number
  soft?: boolean
  children: ReactNode
}) {
  const grain = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg
        viewBox={viewBox}
        width={width}
        height={height}
        fill="none"
        className={cn("block", soft && "text-[#3b3f47] dark:text-[#c9ced8]")}
      >
        <defs>
          <filter id={grain} x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="1.8"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
        <g
          filter={`url(#${grain})`}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {children}
        </g>
      </svg>
    </SceneRoot>
  )
}

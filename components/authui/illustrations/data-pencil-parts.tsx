import { useId, type SVGProps } from "react"

// Copyright (c) 2026 AuthUI · shared file 2a31e8c6 · MIT License · https://authui.pro/license

/**
 * A pencil drawing's frame for the scene set: strokes in `currentColor` broken into graphite grain
 * (fixed path data, so server and client render the same; the filter id comes from `useId`).
 */
export function DataPencil({ children, ...props }: SVGProps<SVGSVGElement>) {
  const grain = useId()
  return (
    <svg aria-hidden="true" fill="none" {...props}>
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
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </g>
    </svg>
  )
}

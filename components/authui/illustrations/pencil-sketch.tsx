import { useId, type SVGProps } from "react"

// Copyright (c) 2026 AuthUI · shared file 92e7554a · MIT License · https://authui.pro/license

/**
 * The frame every pencil illustration is drawn in: an `aria-hidden` SVG whose
 * strokes are broken into graphite grain.
 *
 * Drawings are fixed path data (no randomness) so the server render and the
 * hydration produce the same markup. The pencil look is three things: lines
 * that wobble and a lighter second pass over long ones (the drawing's job),
 * and the turbulence displacement applied here.
 *
 * `currentColor` throughout, separated by opacity, so a drawing works on
 * `bg-card` in both themes. The filter id comes from `useId` so two drawings
 * on one page don't share a `url(#…)`.
 */
export function PencilSketch({ children, ...props }: SVGProps<SVGSVGElement>) {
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

/** A four-pointed spark, the mark the drawings use for "AI". */
export function sparkPath(cx: number, cy: number, r: number): string {
  return `M${String(cx)} ${String(cy - r)} Q${String(cx)} ${String(cy)} ${String(cx + r)} ${String(cy)} Q${String(cx)} ${String(cy)} ${String(cx)} ${String(cy + r)} Q${String(cx)} ${String(cy)} ${String(cx - r)} ${String(cy)} Q${String(cx)} ${String(cy)} ${String(cx)} ${String(cy - r)} Z`
}

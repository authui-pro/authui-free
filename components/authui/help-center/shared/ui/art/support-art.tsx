import { useId } from "react"

import { Art, GL, GlassDefs, Spark } from "./glass"

// Copyright (c) 2026 AuthUI · shared file 1334b13d · MIT License · https://authui.pro/license

/** A glass lifebuoy with a chat bubble: the support overview. */
export function SupportArt({ className }: { className?: string }) {
  const id = useId()
  return (
    <Art className={className}>
      <GlassDefs id={id}>
        <radialGradient id={`${id}-tube`} gradientUnits="userSpaceOnUse" cx="124" cy="84" r="61">
          <stop offset=".57" stopColor="currentColor" stopOpacity=".14" className="text-black" />
          <stop offset=".74" stopColor="currentColor" stopOpacity=".22" className="text-white" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".14" className="text-black" />
        </radialGradient>
      </GlassDefs>
      <circle cx="124" cy="84" r="76" fill={`url(#${id}-b1)`} />
      <circle cx="184" cy="46" r="44" fill={`url(#${id}-b2)`} />
      <ellipse cx="128" cy="158" rx="60" ry="6" fill={`url(#${id}-sh)`} />
      <circle cx="124" cy="84" r="67" strokeWidth="1.5" className={GL.guide} />
      <circle cx="124" cy="84" r="48" stroke={`url(#${id}-t)`} strokeWidth="26" />
      <circle
        cx="124"
        cy="84"
        r="48"
        stroke={`url(#${id}-a)`}
        strokeWidth="26"
        strokeDasharray="37.7 37.7"
        transform="rotate(22.5 124 84)"
      />
      <circle cx="124" cy="84" r="48" stroke={`url(#${id}-tube)`} strokeWidth="26" />
      <circle cx="124" cy="84" r="61" className={GL.rim} />
      <circle cx="124" cy="84" r="35" className={GL.rim} />
      <path
        d="M185 84H191M124 145V151M63 84H57M124 23V17"
        strokeWidth="1.5"
        strokeLinecap="round"
        className={GL.guide}
      />
      <path
        d="M78.9 67.6 A48 48 0 0 1 107.6 38.9"
        strokeWidth="6"
        strokeLinecap="round"
        className="fill-none stroke-white/55 dark:stroke-white/15"
      />
      <rect
        x="168"
        y="108"
        width="44"
        height="44"
        rx="12"
        fill={`url(#${id}-t)`}
        className={GL.rimOn}
      />
      <g
        transform="translate(178 118)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={GL.accentLine}
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
        <path d="m9 12 2 2 4-4" />
      </g>
      <Spark at="198 30" opacity={0.8} />
      <Spark at="58 134" scale={0.62} opacity={0.6} />
    </Art>
  )
}

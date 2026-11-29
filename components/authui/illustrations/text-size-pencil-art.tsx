import { useId, type ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 4e7bf592 · MIT License · https://authui.pro/license

/**
 * Pencil drawing: a small letter A and a big one under a magnifying glass, with two plus marks.
 * Graphite grain from a turbulence filter (its id from `useId`), `currentColor` lines separated by
 * opacity, so it sits on the card in light and dark.
 */
export function TextSizePencilArt(props: ComponentProps<"div">) {
  const grain = useId()
  return (
    <SceneRoot {...props}>
      <svg viewBox="16 14 208 122" width="208" height="122" fill="none" className="block">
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
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M24 120 C60 117 92 121 124 118 M150 121 C176 119 200 121 220 119" opacity=".3" />
          <path d="M38 104 L54 57 L70 104 M44 88 L64 88" />
          <path d="M39 103 L55 58 L69 103" opacity=".35" />
          <path
            d="M146 22 C172 21 192 41 192 66 C193 92 172 111 147 111 C121 112 101 92 101 67 C100 41 120 23 146 22Z"
            strokeWidth={1.8}
          />
          <path
            d="M147 25 C170 25 189 43 189 66 C190 89 171 108 146 108 C123 109 104 90 104 66"
            opacity=".4"
          />
          <path d="M122 98 L146 34 L170 98 M131 76 L161 76" strokeWidth={2.2} />
          <path d="M124 97 L147 36 L168 97" opacity=".4" />
          <path
            d="M159 101 L176 86 M165 103 L183 88 M153 105 L170 91"
            opacity=".3"
            strokeWidth={1.1}
          />
          <path d="M180 99 L211 128 M186 93 L217 122 M211 128 C214 132 220 127 217 122" />
          <path d="M206 28 V40 M200 34 H212" opacity=".7" />
          <path d="M26 40 V48 M22 44 H30" opacity=".5" />
        </g>
      </svg>
    </SceneRoot>
  )
}

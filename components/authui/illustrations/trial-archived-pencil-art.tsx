import { useId, type ComponentProps } from "react"

import { SceneRoot } from "./scene-parts"

// Copyright (c) 2026 AuthUI · shared file 035910fb · MIT License · https://authui.pro/license

/**
 * Pencil drawing: an archive box with its lid closed and a luggage tag tied to the corner (the
 * work is kept, the features are put away). Fixed path data, strokes broken into graphite grain.
 */
export function TrialArchivedPencilArt({ className, ...props }: ComponentProps<"div">) {
  const grain = useId()
  return (
    <SceneRoot className={className} {...props}>
      <svg viewBox="16 14 144 100" width="184" height="128" fill="none" className="block">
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
          {/* The lid: its front, its top in perspective and its side, the front gone over twice. */}
          <path
            d="M31.4 33.2C52 32.6 98 32.8 120.6 33.4Q121.8 33.6 121.6 35L121.2 44.2Q121 45.6 119.6 45.6C96 46 54 45.8 32.6 45.4Q31 45.2 31.2 43.8L31.3 34.4"
            strokeOpacity={0.7}
          />
          <path d="M33 35.4C54 35 96 35.2 118.8 35.6" strokeOpacity={0.25} />
          <path d="M31.8 32.8L40.6 25.8C62 25.2 100 25.4 128.4 26L121 33" strokeOpacity={0.6} />
          <path d="M128.4 26.2C128.6 29.6 128.2 33.4 128.4 36.6L121.6 44.4" strokeOpacity={0.6} />
          {/* The box under it, its shaded side hatched. */}
          <path
            d="M35.8 46.2C35.6 62 36 80 36.2 94.6Q36.4 96.2 38 96.2C60 96.8 96 96.6 114.4 96Q116 95.8 116 94.2C116.4 78 116.2 60 116.6 46.4"
            strokeOpacity={0.7}
          />
          <path d="M38.4 93.8C60 94.4 94 94.2 113.2 93.6" strokeOpacity={0.25} />
          <path d="M116.8 95.2L124 89.4C124.2 76 124 56 124.4 39.8" strokeOpacity={0.55} />
          <path
            d="M118.4 52.6L122.8 49.2M118.4 60.4L122.8 57M118.4 68.2L122.8 64.8M118.4 76L122.8 72.6M118.4 83.8L122.8 80.4M118.6 91.4L122.6 88.2"
            strokeWidth={1}
            strokeOpacity={0.22}
          />
          {/* The hand hole and the label holder on the front. */}
          <path
            d="M64.4 57.8C70 57.2 82 57.4 88.2 58Q91.2 59.4 88.4 63.6C82 64.2 70 64 64.2 63.4Q61.6 61.2 64.6 57.6"
            strokeOpacity={0.5}
          />
          <path
            d="M60.6 72.4C70 72 84 72.2 92.4 72.6L92.2 84.4C84 84.8 70 84.6 60.8 84.2L60.7 72.9"
            strokeOpacity={0.45}
          />
          <path d="M65.6 78.6C72 78.2 80 78.4 86.4 78.6" strokeOpacity={0.35} />
          {/* The string from the lid's corner and the luggage tag with its eyelet and lines. */}
          <path d="M109.6 34.2C115 39.6 122.6 45.4 129.6 54.2" strokeOpacity={0.45} />
          <path
            d="M127.8 54.8L136.6 50.8Q138.2 50.4 138.8 51.8L146.6 70.2Q147.2 71.8 145.8 72.4L134.8 77.4Q133.2 78 132.6 76.6L124.8 58.4Q124.4 56.4 127.6 54.9"
            strokeOpacity={0.7}
            strokeWidth={1.7}
          />
          <path
            d="M131.2 58.6C131.4 57.2 133.2 56.8 133.8 58 134.2 59.4 132.6 60.4 131.6 59.6"
            strokeOpacity={0.6}
          />
          <path d="M133.6 66.2L140.8 63.2M135.8 71.2L142.6 68.4" strokeOpacity={0.35} />
          {/* The ground line. */}
          <path d="M24.6 99.2C56 100 108 99.8 140.4 98.8" strokeOpacity={0.3} />
        </g>
      </svg>
    </SceneRoot>
  )
}

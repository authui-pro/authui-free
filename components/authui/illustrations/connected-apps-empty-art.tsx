import type { SVGProps } from "react"

import { PencilSketch, sparkPath } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file ef786fee · MIT License · https://authui.pro/license

/**
 * The picture Connected apps shows before anything is connected: an AI
 * client's window on the left, a canvas frame on the right, and the
 * client's cable lying a hand's width short of the frame's socket.
 *
 * The gap is the dashed line this application uses for "room for one
 * more" (the unfinished bar in `usage-empty-art`) — the plug is not
 * broken or refused, it has simply not been pushed in yet, which is the
 * state the sentence beside it describes.
 */

/** Corners of the canvas frame, each carrying a selection handle. */
const FRAME_CORNERS = [
  [208.6, 30.4],
  [290.2, 30.2],
  [290, 104.2],
  [208.2, 104.4],
] as const

/** Slanted shading inside the frame's rectangle, each stroke wholly
 * inside it so nothing needs a clip path (and a second id). */
const RECT_HATCH = [52, 58, 64].map((y) => `M253 ${y + 1} L275 ${y - 5}`).join(" ")

export function ConnectedAppsEmptyArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="0 0 320 128" {...props}>
      {/* The client: a window, gone over twice along the top and left. */}
      <path
        d="M38 31 C60 29.6 96 31.8 112 30.6 Q118.6 31 118 37.4 C119 58 117.4 80 118.4 97 Q118 104.4 111.6 103.6 C90 105 58 102.8 37.6 104 Q30.6 103.8 31.2 97 C30 76 32 54 30.8 37.6 Q31 30.6 38 31"
        strokeOpacity={0.6}
      />
      <path
        d="M36 32.8 C66 31.6 92 33.2 113.6 32.2 M32.6 40 C31.8 60 33.4 80 32.8 98"
        strokeOpacity={0.25}
      />
      <path d="M31.6 45.4 C60 44.2 92 46.4 117.8 45" strokeOpacity={0.5} />
      <path d="M38 38.2 h1.6 M44.6 38 h1.6 M51.2 38.2 h1.6" strokeWidth={2.2} strokeOpacity={0.4} />
      <path d={sparkPath(72, 75, 12)} strokeOpacity={0.6} />
      <path d={sparkPath(94, 60, 4.5)} strokeOpacity={0.4} />
      <path d={sparkPath(52, 91, 3.5)} strokeOpacity={0.3} />

      {/* Its cable, sagging under its own weight, and the plug. */}
      <path
        d="M118.4 82 C129 83 126 111 137 108.6 C147 106.4 139.6 68.6 150.4 68"
        strokeOpacity={0.6}
      />
      <path
        d="M150.6 60.4 L163.6 60 Q165 68 164 76.2 L150.4 75.8 Q149.4 68 150.6 60.4 Z"
        strokeOpacity={0.7}
      />
      <path
        d="M154 63.6 L153.8 72.6 M157.6 63.4 L157.8 72.8"
        strokeWidth={0.9}
        strokeOpacity={0.25}
      />
      <path d="M164.4 64 L171 63.8 M164.4 72 L171.2 72.2" strokeOpacity={0.7} />

      {/* The distance still to go. */}
      <path d="M177 68.2 L194 67.8" strokeOpacity={0.3} strokeDasharray="3 5" />

      {/* The socket on the frame's edge. */}
      <path d="M208.4 58.4 L199 58 Q197.4 68 198.6 78 L208.2 77.6" strokeOpacity={0.7} />
      <path d="M201.8 64 L204.8 63.9 M201.8 72 L204.8 72.2" strokeOpacity={0.6} />

      {/* The canvas: a selected frame with a little drawn in it. */}
      <path d="M209 23.4 L231 23" strokeOpacity={0.3} />
      <path
        d="M208.6 30.4 C236 29.4 264 31.6 290.2 30.2 C289.4 54 291.2 80 290 104.2 C262 105.4 236 103 208.2 104.4 C209.2 80 207.6 54 208.6 30.4"
        strokeOpacity={0.6}
      />
      <path
        d="M211 106 C240 104.8 262 106.8 288 105.8 M291.8 34 C291 58 292.6 80 291.6 101"
        strokeOpacity={0.25}
      />
      {FRAME_CORNERS.map(([x, y]) => (
        <path
          key={`${String(x)}:${String(y)}`}
          d={`M${x - 3} ${y - 3} h6 v6 h-6 Z`}
          strokeWidth={1.1}
          strokeOpacity={0.55}
        />
      ))}
      <path
        d="M222 56.4 C221.6 43 242.6 43.4 242 56 C242.4 69.4 221.4 68.6 222 56.4"
        strokeOpacity={0.55}
      />
      <path d={RECT_HATCH} strokeWidth={1} strokeOpacity={0.22} />
      <path d="M250.4 46.2 L278 45.8 L277.6 66.2 L250 66 Z" strokeOpacity={0.55} />
      <path
        d="M222 82 C240 81 258 83 278 81.6 M222 92 C236 91.2 248 92.6 262 91.8"
        strokeOpacity={0.35}
      />
    </PencilSketch>
  )
}

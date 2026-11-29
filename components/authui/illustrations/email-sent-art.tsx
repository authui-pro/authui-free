import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file 28709476 · MIT License · https://authui.pro/license

/**
 * The picture shown after a sign-in link is sent: a sealed envelope in flight,
 * speed lines trailing behind it. What is here: the letter, already on its way.
 * What is missing is the reader opening it, which the sentence beside it asks for.
 *
 * Replaces an icon-in-a-circle (MailCheck), which read as a generic toast.
 */

/** Pivot of the envelope's tilt: its centre, so the flap tip stays on the seal. */
const TILT = "rotate(-8 132 63)"

export function EmailSentArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="36 24 144 80" {...props}>
      {/* Speed lines behind it. */}
      <path d="M58 52 C68 51.6 76 52.4 84.4 51.8" strokeWidth={1.2} strokeOpacity={0.35} />
      <path d="M44 64.4 C60 64 74 64.8 86 64.2" strokeWidth={1.2} strokeOpacity={0.35} />
      <path d="M62 76.8 C70 76.4 78 77 84.6 76.6" strokeWidth={1.2} strokeOpacity={0.35} />

      <g transform={TILT}>
        {/* The envelope's body; the outline ends just short of its start. */}
        <path
          d="M96.6 40.4 C120 39.2 146 39.8 167.6 38.2 C168.4 54 168 70 168.8 85.6 C145 86.8 120 87.6 97.2 87.8 C96.4 72 97 56 96.2 41.4"
          strokeOpacity={0.65}
        />
        {/* Top and bottom edges gone over a second time. */}
        <path d="M99 42.4 C122 41.4 146 41.8 165.4 40.6" strokeOpacity={0.25} />
        <path d="M100 89.8 C124 89.4 146 88.8 166 88" strokeOpacity={0.25} />

        {/* The flap, closed down to the seal. */}
        <path
          d="M97.4 41.6 C110 52 121 59.6 127.6 63.6 M136.8 63.2 C146 57.6 156 50.4 167.4 39.4"
          strokeOpacity={0.65}
        />
        {/* The folds of the lower half. */}
        <path d="M97.6 86.8 L121.6 64.6 M168.2 84.8 L143.8 63.8" strokeOpacity={0.4} />
        {/* Shading in the bottom fold. */}
        <path
          d="M150 84 L156 77.4 M156.6 84.4 L161.6 78.8 M163 84 L166 80.6"
          strokeWidth={1}
          strokeOpacity={0.22}
        />

        {/* The seal holding it shut. */}
        <path
          d="M127.2 66.4 Q127 61 132.2 61 Q137.4 61.2 137.2 66.2 Q137 71.2 132 71 Q127.6 70.8 127.4 67.4"
          strokeWidth={1.7}
          strokeOpacity={0.7}
        />
        <path d="M130.2 66.2 Q132.2 64.2 134.2 66.4" strokeWidth={1.1} strokeOpacity={0.45} />
      </g>
    </PencilSketch>
  )
}

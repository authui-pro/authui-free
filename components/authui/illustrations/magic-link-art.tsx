import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file 2c542d7f · MIT License · https://authui.pro/license

/**
 * The magic-link step: an envelope just opened, the letter half out of it with a chain link on
 * it, and two sparks. What is here: the link, delivered. What is missing is the click on it,
 * which the button below asks for. Unlike `EmailSentArt` (an envelope still in flight), this
 * one has arrived — the step is about opening it, not waiting for it.
 *
 * No fills, so only what would be visible is drawn: the letter's sides stop where they go into
 * the envelope's pocket, and the open flap shows only beside the letter.
 */

/** Pivot of the chain link's tilt: the middle of the letter's upper half. */
const LINK_TILT = "rotate(-40 108 39)"

export function MagicLinkArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="50 10 110 96" {...props}>
      {/* The letter, its sides ending at the pocket; its top gone over twice. */}
      <path
        d="M80.2 57.6 C79.8 46 80.6 34 80.4 23.4 Q80.4 22 82 22.2 C98 21.6 118 22.4 134.2 21.8 Q135.8 21.8 135.8 23.4 C135.4 36 136.2 46 135.6 57.4"
        strokeOpacity={0.65}
      />
      <path d="M83.4 19.8 C98 19.4 118 20 132.8 19.6" strokeOpacity={0.25} />

      {/* The chain link printed on it: two loops meeting at their ends. */}
      <g transform={LINK_TILT}>
        <path
          d="M98 35.2 C101 34.8 103 35.2 106 35 Q110.2 35 110.2 39 Q110 43.2 105.6 43 C103 43.2 101 42.8 98.2 43 Q93.8 42.8 94 38.8 Q94.2 35.4 97.4 35.4"
          strokeWidth={1.7}
          strokeOpacity={0.7}
        />
        <path
          d="M110.4 35.4 C113 34.8 115 35.4 118 35 Q122.2 35.2 122 39.2 Q121.8 43 117.8 43.2 C115 42.8 113 43.2 110.2 42.8 Q106 43 106.2 39 Q106 35.6 109.6 35.2"
          strokeWidth={1.7}
          strokeOpacity={0.7}
        />
      </g>
      {/* A couple of lines of text under it. */}
      <path d="M94 55.4 C102 55 112 55.6 122 55.2" strokeOpacity={0.4} />
      <path d="M98 60.6 C104 60.2 110 60.8 117.6 60.4" strokeOpacity={0.35} />

      {/* The flap, folded open behind the letter: only its ends show. */}
      <path d="M70.4 52.2 L79.6 45.6 M146 52.2 L136.4 45.8" strokeOpacity={0.5} />

      {/* The envelope's body, its bottom gone over twice. */}
      <path
        d="M70.4 52.4 C70 66 70.8 82 70.4 95.6 Q70.6 96.8 71.8 96.8 C95 97.2 122 96.4 144.8 96.8 Q146.2 96.8 146 95.4 C146.4 82 145.8 66 146.2 53"
        strokeOpacity={0.65}
      />
      <path d="M74 99.2 C96 99.6 122 98.8 142.4 99.2" strokeOpacity={0.25} />

      {/* The pocket's edge the letter comes out of, and the folds below it. */}
      <path
        d="M70.6 52.6 C84 60.4 96 67.6 107.8 74.2 C120 67.4 133 60.2 145.8 52.4"
        strokeOpacity={0.6}
      />
      <path d="M71.6 95.6 L100 76.8 M145 95.6 L116.4 76.8" strokeOpacity={0.4} />
      {/* Shade in the right fold. */}
      <path
        d="M130.4 94 L136 88.2 M137 94.4 L142 89.2 M142.8 93.4 L145 91.2"
        strokeWidth={1}
        strokeOpacity={0.22}
      />

      {/* Sparks: it is a magic link. */}
      <path
        d="M148.4 22.4 L148.8 32 M143.8 27.4 L153.4 27 M60.6 34.6 L60.8 40.8 M57.6 37.8 L63.8 37.6"
        strokeWidth={1.2}
        strokeOpacity={0.35}
      />
    </PencilSketch>
  )
}

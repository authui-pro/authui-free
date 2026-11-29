import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file 487b23e9 · MIT License · https://authui.pro/license

/**
 * The picture the passkeys section shows while there are none: a key
 * rack on the wall, every hook bare, and on one of them the outline of
 * the key that would hang there.
 *
 * It stands ALONE — no card around it and no sentence under it — so it
 * has to say "no passkeys yet" by itself: bare hooks are "none", and the
 * dashed key is this application's line for "room for one more". (A ring
 * beside a fingerprint was drawn first and said "passkey" without saying
 * "none".) The section keeps the sentence for a screen reader, which
 * this `aria-hidden` drawing gives nothing.
 */

/** Where the hooks hang from the board's lower edge. */
const HOOKS = [106, 142, 178, 214] as const
/** The hook the key-to-be hangs on. */
const KEY_HOOK = 142

/** A J-shaped hook; the lean alternates so no two are the same stroke. */
function hookPath(x: number, index: number): string {
  const lean = index % 2 === 0 ? 0.5 : -0.4
  return `M${x} 44.4 C${x + lean} 49 ${x - lean} 53 ${x + 0.2} 57 Q${x + 0.6} 64.4 ${x + 6.4} 64 Q${x + 12} 63.6 ${x + 11.6} 57.4`
}

export function PasskeysEmptyArt(props: SVGProps<SVGSVGElement>) {
  const key = KEY_HOOK + 6
  return (
    <PencilSketch viewBox="40 8 240 124" {...props}>
      {/* The board, its lower edge gone over twice, and its grain. */}
      <path
        d="M76 22.4 C130 21.2 190 23.4 244 22.2 Q250.4 22.4 250 28 C250.6 32 249.6 36 250.2 39.6 Q250 44.6 244 44.2 C190 45.4 130 43.4 76 44.6 Q69.6 44.4 70 39.6 C69.4 36 70.4 32 69.8 28 Q70 22.2 76 22.4"
        strokeOpacity={0.65}
      />
      <path d="M78 46.4 C132 45.4 188 47 242 46" strokeOpacity={0.25} />
      <path
        d="M98 29.6 C130 28.8 160 30.4 196 29.4 M118 37 C150 36.2 190 37.6 224 36.8"
        strokeWidth={1}
        strokeOpacity={0.2}
      />
      {/* The two screws holding it up. */}
      <path
        d="M79.4 33.4 C79.2 29.6 85 29.6 84.8 33.4 C85 37.2 79.2 37.2 79.4 33.4 M235.4 33.2 C235.2 29.4 241 29.4 240.8 33.2 C241 37 235.2 37 235.4 33.2"
        strokeOpacity={0.5}
      />

      {HOOKS.map((x, index) => (
        <path key={x} d={hookPath(x, index)} strokeWidth={1.7} strokeOpacity={0.7} />
      ))}

      {/* The key that is not there yet, hanging by its bow. */}
      <g strokeOpacity={0.4} strokeDasharray="3 4">
        <path
          d={`M${key - 12} 73.4 C${key - 12.4} 57 ${key + 12.4} 57.2 ${key + 12} 73 C${key + 12.4} 89.2 ${key - 12.4} 89 ${key - 12} 73.4`}
        />
        <path
          d={`M${key - 4.6} 67.6 C${key - 4.8} 61.6 ${key + 4.8} 61.8 ${key + 4.6} 67.6 C${key + 4.8} 73.6 ${key - 4.8} 73.4 ${key - 4.6} 67.6`}
        />
        <path d={`M${key - 5.2} 84.6 L${key - 5} 123.6 L${key + 5.4} 123.4 L${key + 5.2} 84.4`} />
        <path
          d={`M${key + 5.4} 102 L${key + 15} 101.8 L${key + 15.2} 108 L${key + 5.6} 108.2 M${key + 5.6} 113.4 L${key + 12} 113.2 L${key + 12.2} 119 L${key + 5.6} 119.2`}
        />
      </g>
    </PencilSketch>
  )
}

import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file b2fcd082 · MIT License · https://authui.pro/license

/**
 * The reset-password step: a padlock, shut, and beside it a key drawn dashed — the key that
 * opened it is gone, and a new one is still to be made. What is here: the account, locked.
 * What is missing: the new password, which the form below starts.
 */
export function ResetPasswordArt(props: SVGProps<SVGSVGElement>) {
  return (
    <PencilSketch viewBox="24 16 110 76" {...props}>
      {/* The shackle, closed into the body. */}
      <path
        d="M41.4 44.2 C41 35 42.6 26.4 54.2 26 C66 25.6 67.6 35 67.2 44"
        strokeWidth={1.7}
        strokeOpacity={0.7}
      />
      <path
        d="M47 43.6 C46.8 36.6 48.4 31.6 54.4 31.4 C60.6 31.2 62 36.6 61.8 43.4"
        strokeOpacity={0.4}
      />

      {/* The body, its bottom gone over twice, shade on the right. */}
      <path
        d="M38.6 44.4 C50 43.8 62 44.4 70.4 44 Q74.4 44 74.2 48.4 C74.6 58 73.8 68 74.2 76 Q74.2 80.2 70 80.2 C60 80.6 48 79.8 38.8 80.2 Q34.4 80.2 34.6 76 C34.2 66 35 56 34.6 49.2 Q34.8 44.8 37.6 44.6"
        strokeOpacity={0.65}
      />
      <path d="M38.4 82.6 C50 83 62 82.4 70.6 82.8" strokeOpacity={0.25} />
      <path
        d="M66 78 L72 72 M66.4 71.2 L72.4 65.2 M66.6 64.4 L72.6 58.4"
        strokeWidth={1}
        strokeOpacity={0.22}
      />

      {/* The keyhole. */}
      <path
        d="M54.4 57.4 Q58.6 57.6 58.4 61.4 Q58.2 65 54.2 64.8 Q50.4 64.6 50.6 61 Q50.8 57.6 53.6 57.6"
        strokeOpacity={0.65}
      />
      <path d="M52.8 64.4 L52.4 71.4 Q54.4 72.2 56.2 71.2 L55.8 64.4" strokeOpacity={0.6} />

      {/* The new key, not made yet: pointing at the lock, drawn dashed. */}
      <path
        d="M115.4 49.6 C120.8 49.6 124.4 54 124.2 59.4 C124 64.6 120.2 68.8 115 68.6 C109.6 68.4 105.6 64.4 105.8 59 C106 54 109.6 49.8 114.2 50"
        strokeDasharray="3 4"
        strokeOpacity={0.38}
      />
      <path
        d="M105.8 56.8 C97 56.4 88 57 81.4 56.6 Q79 59.2 81.2 61.8 L85.4 61.8 L85.6 68.6 L90.8 68.4 L90.6 61.8 L94.6 61.8 L94.8 66.2 L99.4 66 L99.2 61.8 C101.4 61.8 103.6 61.6 105.8 61.6"
        strokeDasharray="3 4"
        strokeOpacity={0.38}
      />
    </PencilSketch>
  )
}

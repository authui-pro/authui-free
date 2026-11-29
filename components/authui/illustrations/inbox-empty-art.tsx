import type { SVGProps } from "react"

import { PencilSketch } from "./pencil-sketch"

// Copyright (c) 2026 AuthUI · shared file abb9cba5 · MIT License · https://authui.pro/license

/**
 * The picture the inbox shows while a tab holds nothing: a letter tray
 * with nothing in it, and above it what its emptiness means.
 *
 * Two meanings, because the two tabs' are opposite. Unread being empty
 * is an achievement — everything was read — so it gets a tick. All being
 * empty is a beginning — nothing was ever sent — so it gets the dashed
 * outline of a letter on its way down, this application's line for "room
 * for one more". One tray under both: it is the same inbox.
 */
export type InboxEmptyArtProps = SVGProps<SVGSVGElement> & {
  variant: "caught-up" | "nothing-yet"
}

export function InboxEmptyArt({ variant, ...props }: InboxEmptyArtProps) {
  return (
    <PencilSketch viewBox="0 0 320 150" {...props}>
      {/* The tray's walls, rising to the back. */}
      <path
        d="M104.4 94 C110 83 116.6 72 122.4 62.4 C146 61.4 174 63 198 62 C204 72.4 210 83 215.8 93.6"
        strokeOpacity={0.6}
      />
      <path d="M124.6 64.6 C148 63.8 172 65 195.6 64.2" strokeOpacity={0.25} />

      {/* Its front, with the notch a hand reaches into. */}
      <path
        d="M104.4 94 C116 93.2 128 94.6 138.4 93.8 Q141 105.4 152 105 C157 105.6 163 104.6 168.4 105.2 Q179.6 105 181.8 93.6 C192 94.4 204 93 215.8 93.6"
        strokeOpacity={0.65}
      />
      <path
        d="M104.4 94 C103.6 104 105 114 104.2 123.6 Q104.6 128.4 109 128 C142 129.2 178 127 211.4 128.2 Q216 128 215.8 123.6 C216.6 114 215.2 104 215.8 93.6"
        strokeOpacity={0.65}
      />
      <path d="M110 130 C144 131 176 129.2 210 130.2" strokeOpacity={0.25} />
      {/* A little shading on the front's right side. */}
      <path
        d="M192 122 L200 110 M199 123 L207 111 M206 123.4 L212 114"
        strokeWidth={1}
        strokeOpacity={0.22}
      />

      {/* The table it stands on. */}
      <path d="M70 138.4 C120 137.2 200 139.4 250 138" strokeOpacity={0.3} />

      {variant === "caught-up" ? (
        <>
          {/* Everything read: a tick, gone over twice. */}
          <path
            d="M144.4 34.6 C148.6 38.6 152.6 43.4 156.2 48.6 C162 38.6 169.6 28.4 178.4 19.6"
            strokeWidth={1.8}
            strokeOpacity={0.7}
          />
          <path
            d="M146.6 37.8 C150 41.2 153.6 45.6 156.6 50.6 C162.6 40.6 169.6 31 176.6 23.6"
            strokeOpacity={0.25}
          />
          <path
            d="M130 27 L124.4 23.6 M128 41 L121.6 42 M188.6 36 L195 34.4 M185 48.6 L190.4 52.4 M163 12.6 L161.6 6.4"
            strokeWidth={1.1}
            strokeOpacity={0.3}
          />
        </>
      ) : (
        <>
          {/* Nothing sent yet: where the first letter would come from. */}
          <g transform="rotate(-8 160 30)" strokeOpacity={0.34} strokeDasharray="3 5">
            <path d="M138.4 16.4 L181.6 16 L182 44.2 L138 44.4 Z" />
            <path d="M139.6 17.6 L160 32.4 L180.6 17.4" />
          </g>
          <path d="M160 51 L160.4 71" strokeOpacity={0.3} strokeDasharray="3 5" />
          <path d="M155.4 66.6 L160.4 73.4 L165.2 66.4" strokeOpacity={0.35} />
        </>
      )}
    </PencilSketch>
  )
}
